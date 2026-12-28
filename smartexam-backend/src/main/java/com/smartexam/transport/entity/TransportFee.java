package com.smartexam.transport.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.smartexam.common.entity.BaseEntity;
import com.smartexam.organization.entity.Organization;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.experimental.SuperBuilder;

@Entity
@Table(name = "transport_fees")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@SuperBuilder
public class TransportFee extends BaseEntity {
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "organization_id", nullable = false)
    @JsonIgnore
    private Organization organization;
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "assignment_id", nullable = false)
    @JsonIgnore
    private StudentTransportAssignment assignment;
    @Column(name = "student_id", nullable = false)
    private Long studentId;
    @Column(name = "fee_month", nullable = false, length = 7)
    private String feeMonth;
    @Column(name = "amount_due", nullable = false, precision = 10, scale = 2)
    private java.math.BigDecimal amountDue;
    @Column(name = "amount_paid", nullable = false, precision = 10, scale = 2)
    private java.math.BigDecimal amountPaid;
    @Column(name = "due_date")
    private java.time.LocalDate dueDate;
    @Column(name = "paid_on")
    private java.time.LocalDate paidOn;
    @Column(name = "payment_mode", length = 30)
    private String paymentMode;
    @Column(name = "transaction_reference", length = 100)
    private String transactionReference;
    @Column(name = "status", nullable = false, length = 20)
    private String status;

    @JsonProperty("organizationId")
    public Long getOrganizationId() {
        return organization.getId();
    }

    @JsonProperty("assignmentId")
    public Long getAssignmentId() {
        return assignment.getId();
    }
}
