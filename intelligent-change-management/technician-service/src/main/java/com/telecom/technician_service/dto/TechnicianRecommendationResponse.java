package com.telecom.technician_service.dto;

import java.util.List;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TechnicianRecommendationResponse {
    private String crId;
    private List<TechnicianRecommendationDto> recommendations;
}
