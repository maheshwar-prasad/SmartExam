package com.smartexam.fees.dues.service;

import com.smartexam.fees.dues.dto.FeeDuesPreviewResponse;
import com.smartexam.fees.dues.dto.GenerateFeeDuesRequest;
import com.smartexam.fees.dues.dto.GenerateFeeDuesResponse;
import com.smartexam.fees.dues.dto.FeeDueRowResponse;

import java.util.List;

public interface FeeDuesService {
    FeeDuesPreviewResponse preview(GenerateFeeDuesRequest request);
    GenerateFeeDuesResponse generate(GenerateFeeDuesRequest request);
    List<FeeDueRowResponse> getDues(Long academicSessionId, String billingMonth);
}
