package com.smartexam.fees.onlinepayment.dto;
import jakarta.validation.constraints.NotEmpty; import jakarta.validation.constraints.NotNull; import java.util.List;
public record CreateFeeOnlineOrderRequest(@NotEmpty List<@NotNull Long> dueIds) {}
