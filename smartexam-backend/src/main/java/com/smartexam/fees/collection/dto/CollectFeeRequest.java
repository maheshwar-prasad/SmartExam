package com.smartexam.fees.collection.dto;

import com.smartexam.fees.collection.entity.FeePaymentMethod;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.util.List;

@Getter
@Setter
public class CollectFeeRequest {
    @NotEmpty
    private List<@NotNull Long> dueIds;

    @NotNull
    @DecimalMin(value = "0.01")
    private BigDecimal amount;

    @NotNull
    private FeePaymentMethod paymentMethod;

    @Size(max = 100)
    private String transactionReference;

    @Size(max = 500)
    private String remarks;
}
