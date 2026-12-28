package com.smartexam.fees.onlinepayment.service;

import com.smartexam.fees.onlinepayment.dto.CreateFeeOnlineOrderRequest;
import com.smartexam.fees.onlinepayment.dto.FeeOnlineOrderResponse;
import com.smartexam.fees.onlinepayment.dto.VerifyFeeOnlinePaymentRequest;

import java.util.List;

public interface FeeOnlinePaymentService {
    FeeOnlineOrderResponse createOrder(CreateFeeOnlineOrderRequest request);

    FeeOnlineOrderResponse verify(VerifyFeeOnlinePaymentRequest request);

    List<FeeOnlineOrderResponse> recentOrders();
}
