package com.smartexam.fees.onlinepayment.service.impl;

import com.razorpay.Order;
import com.razorpay.RazorpayClient;
import com.razorpay.Utils;
import com.smartexam.fees.collection.dto.CollectFeeRequest;
import com.smartexam.fees.collection.dto.FeePaymentResponse;
import com.smartexam.fees.collection.entity.FeePaymentMethod;
import com.smartexam.fees.collection.repository.StudentFeeDueCollectionRepository;
import com.smartexam.fees.collection.service.FeeCollectionService;
import com.smartexam.fees.dues.entity.FeeDueStatus;
import com.smartexam.fees.dues.entity.StudentFeeDue;
import com.smartexam.fees.onlinepayment.dto.CreateFeeOnlineOrderRequest;
import com.smartexam.fees.onlinepayment.dto.FeeOnlineOrderResponse;
import com.smartexam.fees.onlinepayment.dto.VerifyFeeOnlinePaymentRequest;
import com.smartexam.fees.onlinepayment.entity.FeeOnlinePaymentOrder;
import com.smartexam.fees.onlinepayment.entity.FeeOnlinePaymentStatus;
import com.smartexam.fees.onlinepayment.repository.FeeOnlinePaymentOrderRepository;
import com.smartexam.fees.onlinepayment.service.FeeOnlinePaymentService;
import com.smartexam.organization.entity.Organization;
import com.smartexam.organization.repository.OrganizationRepository;
import com.smartexam.payment.config.RazorpayProperties;
import com.smartexam.security.service.CurrentUserService;
import lombok.RequiredArgsConstructor;
import org.json.JSONObject;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class FeeOnlinePaymentServiceImpl implements FeeOnlinePaymentService {
    private final FeeOnlinePaymentOrderRepository orderRepository;
    private final StudentFeeDueCollectionRepository dueRepository;
    private final FeeCollectionService feeCollectionService;
    private final OrganizationRepository organizationRepository;
    private final CurrentUserService currentUserService;
    private final RazorpayClient razorpayClient;
    private final RazorpayProperties razorpayProperties;

    @Override
    public FeeOnlineOrderResponse createOrder(CreateFeeOnlineOrderRequest request) {
        Long orgId = organizationId();
        List<Long> ids = request.dueIds().stream().distinct().sorted().toList();
        if (ids.isEmpty())
            throw new IllegalArgumentException("Select at least one outstanding due.");
        List<StudentFeeDue> dues = dueRepository.findAllByOrganizationIdAndIdInOrderByDueDateAscIdAsc(orgId, ids);
        if (dues.size() != ids.size())
            throw new AccessDeniedException("One or more selected dues do not belong to your organization.");
        BigDecimal amount = BigDecimal.ZERO;
        for (StudentFeeDue due : dues) {
            if (due.getStatus() != FeeDueStatus.PENDING && due.getStatus() != FeeDueStatus.PARTIALLY_PAID)
                throw new IllegalArgumentException("Due " + due.getId() + " is not payable.");
            BigDecimal paid = due.getPaidAmount() == null ? BigDecimal.ZERO : due.getPaidAmount();
            BigDecimal balance = due.getAmount().subtract(paid).max(BigDecimal.ZERO);
            if (balance.signum() <= 0)
                throw new IllegalArgumentException("Due " + due.getId() + " has no outstanding balance.");
            amount = amount.add(balance);
        }
        long paise = amount.movePointRight(2).longValueExact();
        try {
            JSONObject body = new JSONObject();
            body.put("amount", paise);
            body.put("currency", "INR");
            body.put("receipt", "FEE-" + UUID.randomUUID().toString().replace("-", "").substring(0, 18));
            JSONObject notes = new JSONObject();
            notes.put("organization_id", orgId);
            notes.put("due_ids", ids.toString());
            body.put("notes", notes);
            Order rzOrder = razorpayClient.orders.create(body);
            Organization org = organizationRepository.findById(orgId).orElseThrow(() -> new IllegalStateException("Organization not found."));
            FeeOnlinePaymentOrder entity = new FeeOnlinePaymentOrder();
            entity.setOrganization(org);
            entity.setRazorpayOrderId(rzOrder.get("id"));
            entity.setDueIdsCsv(ids.stream().map(String::valueOf).collect(Collectors.joining(",")));
            entity.setAmount(amount);
            entity.setCurrency("INR");
            entity.setStatus(FeeOnlinePaymentStatus.CREATED);
            return response(orderRepository.save(entity), null);
        } catch (Exception ex) {
            throw new IllegalStateException("Unable to create Razorpay fee payment order.", ex);
        }
    }

    @Override
    public FeeOnlineOrderResponse verify(VerifyFeeOnlinePaymentRequest request) {
        Long orgId = organizationId();
        FeeOnlinePaymentOrder order = orderRepository.findByRazorpayOrderIdAndOrganizationId(request.razorpayOrderId(), orgId).orElseThrow(() -> new IllegalArgumentException("Payment order not found for this organization."));
        if (order.getStatus() == FeeOnlinePaymentStatus.PAID)
            return response(order, null);
        if (order.getStatus() != FeeOnlinePaymentStatus.CREATED)
            throw new IllegalStateException("Payment order cannot be verified in status " + order.getStatus());
        try {
            JSONObject opts = new JSONObject();
            opts.put("razorpay_order_id", request.razorpayOrderId());
            opts.put("razorpay_payment_id", request.razorpayPaymentId());
            opts.put("razorpay_signature", request.razorpaySignature());
            if (!Utils.verifyPaymentSignature(opts, razorpayProperties.keySecret()))
                throw new SecurityException("Invalid Razorpay payment signature.");
        } catch (SecurityException ex) {
            order.setStatus(FeeOnlinePaymentStatus.FAILED);
            order.setFailureReason(ex.getMessage());
            orderRepository.save(order);
            throw ex;
        } catch (Exception ex) {
            throw new IllegalStateException("Unable to verify Razorpay payment.", ex);
        }
        List<Long> dueIds = Arrays.stream(order.getDueIdsCsv().split(",")).map(String::trim).filter(s -> !s.isEmpty()).map(Long::valueOf).toList();
        CollectFeeRequest collect = new CollectFeeRequest();
        collect.setDueIds(dueIds);
        collect.setAmount(order.getAmount());
        collect.setPaymentMethod(FeePaymentMethod.ONLINE);
        collect.setTransactionReference(request.razorpayPaymentId());
        collect.setRemarks("Razorpay online fee payment; order " + order.getRazorpayOrderId());
        FeePaymentResponse receipt = feeCollectionService.collect(collect);
        order.setRazorpayPaymentId(request.razorpayPaymentId());
        order.setFeePaymentId(receipt.getPaymentId());
        order.setStatus(FeeOnlinePaymentStatus.PAID);
        order.setVerifiedAt(LocalDateTime.now());
        return response(orderRepository.save(order), receipt.getReceiptNumber());
    }

    @Override
    @Transactional(readOnly = true)
    public List<FeeOnlineOrderResponse> recentOrders() {
        return orderRepository.findTop20ByOrganizationIdOrderByCreatedAtDesc(organizationId()).stream().map(o -> response(o, null)).toList();
    }

    private FeeOnlineOrderResponse response(FeeOnlinePaymentOrder o, String receipt) {
        return new FeeOnlineOrderResponse(o.getId(), razorpayProperties.keyId(), o.getRazorpayOrderId(), o.getAmount(), o.getAmount().movePointRight(2).longValueExact(), o.getCurrency(), o.getStatus().name(), o.getFeePaymentId(), receipt);
    }

    private Long organizationId() {
        Long id = currentUserService.getOrganizationId();
        if (id == null)
            throw new IllegalStateException("No organization is associated with the logged-in user.");
        return id;
    }
}
