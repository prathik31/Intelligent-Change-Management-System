package com.telecom.technician_service.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RecommendationScoreBreakdown {
    private double availabilityScore;
    private double locationScore;
    private double skillScore;
    private double experienceScore;
}
