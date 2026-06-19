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
public class TechnicianRecommendationDto {
    private String technicianId;
    private String fullName;
    private double score;
    private String recommendationReason;
    private double availabilityScore;
    private double locationScore;
    private double skillScore;
    private double experienceScore;
    private List<String> reasons;
}
