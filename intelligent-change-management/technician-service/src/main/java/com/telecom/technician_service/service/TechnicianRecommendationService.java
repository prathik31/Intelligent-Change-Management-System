package com.telecom.technician_service.service;

import java.time.LocalDateTime;
import java.time.format.DateTimeParseException;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Map;

import org.springframework.stereotype.Service;

import com.telecom.technician_service.dto.RecommendationScoreBreakdown;
import com.telecom.technician_service.dto.TechnicianRecommendationDto;
import com.telecom.technician_service.dto.TechnicianRecommendationResponse;
import com.telecom.technician_service.entity.Technician;
import com.telecom.technician_service.exception.ResourceNotFoundException;
import com.telecom.technician_service.repository.TechnicianRepository;
import com.telecom.technician_service.repository.TechnicianScheduleRepository;

@Service
public class TechnicianRecommendationService {

    private static final int RECOMMENDATION_LIMIT = 5;

    private final TechnicianRepository technicianRepository;
    private final TechnicianScheduleRepository scheduleRepository;
    private final ExternalServiceClient externalServiceClient;

    public TechnicianRecommendationService(TechnicianRepository technicianRepository,
                                           TechnicianScheduleRepository scheduleRepository,
                                           ExternalServiceClient externalServiceClient) {
        this.technicianRepository = technicianRepository;
        this.scheduleRepository = scheduleRepository;
        this.externalServiceClient = externalServiceClient;
    }

    public TechnicianRecommendationResponse recommendTechnicians(String crId) {
        Map<String, Object> changeRequest = externalServiceClient.fetchChangeRequest(crId);
        if (changeRequest == null || changeRequest.isEmpty()) {
            throw new ResourceNotFoundException("Change request not found: " + crId);
        }

        String crRegion = asString(changeRequest.get("region"));
        String crDomain = asString(changeRequest.get("domain"));
        String crChangeType = asString(changeRequest.get("changeType"));
        LocalDateTime scheduledStart = asLocalDateTime(changeRequest.get("scheduledStart"));
        LocalDateTime scheduledEnd = asLocalDateTime(changeRequest.get("scheduledEnd"));

        List<TechnicianRecommendationDto> recommendations = technicianRepository.findByActiveTrue().stream()
                .map(technician -> buildRecommendation(technician, crRegion, crDomain, crChangeType, scheduledStart, scheduledEnd))
                .sorted(Comparator.comparing(TechnicianRecommendationDto::getScore).reversed())
                .limit(RECOMMENDATION_LIMIT)
                .toList();

        return TechnicianRecommendationResponse.builder()
                .crId(crId)
                .recommendations(recommendations)
                .build();
    }

    private TechnicianRecommendationDto buildRecommendation(Technician technician,
                                                            String crRegion,
                                                            String crDomain,
                                                            String crChangeType,
                                                            LocalDateTime scheduledStart,
                                                            LocalDateTime scheduledEnd) {
        List<String> reasons = new ArrayList<>();

        RecommendationScoreBreakdown breakdown = RecommendationScoreBreakdown.builder()
                .availabilityScore(calculateAvailabilityScore(technician, scheduledStart, scheduledEnd, reasons))
                .locationScore(calculateLocationScore(technician, crRegion, reasons))
                .skillScore(calculateSkillScore(technician, crDomain, crChangeType, reasons))
                .experienceScore(calculateExperienceScore(technician, reasons))
                .build();

        double totalScore = breakdown.getAvailabilityScore()
                + breakdown.getLocationScore()
                + breakdown.getSkillScore()
                + breakdown.getExperienceScore();
        double roundedTotalScore = round(totalScore);

        return TechnicianRecommendationDto.builder()
                .technicianId(technician.getTechnicianId())
                .fullName(technician.getFullName())
                .score(roundedTotalScore)
                .recommendationReason(buildRecommendationReason(reasons, roundedTotalScore))
                .availabilityScore(round(breakdown.getAvailabilityScore()))
                .locationScore(round(breakdown.getLocationScore()))
                .skillScore(round(breakdown.getSkillScore()))
                .experienceScore(round(breakdown.getExperienceScore()))
                .reasons(reasons)
                .build();
    }

    private double calculateAvailabilityScore(Technician technician,
                                              LocalDateTime scheduledStart,
                                              LocalDateTime scheduledEnd,
                                              List<String> reasons) {
        if (scheduledStart != null && scheduledEnd != null) {
            long overlapCount = scheduleRepository.countOverlappingSchedules(
                    technician.getTechnicianId(),
                    scheduledStart,
                    scheduledEnd);

            if (overlapCount > 0) {
                reasons.add("Overlapping scheduled CR during requested maintenance window");
                return 0;
            }

            reasons.add("Available during requested maintenance window");
        }

        String availabilityStatus = normalize(technician.getAvailabilityStatus());
        if ("AVAILABLE".equals(availabilityStatus)) {
            return 70;
        }
        if ("ON_CALL".equals(availabilityStatus)) {
            return 50;
        }
        if ("BUSY".equals(availabilityStatus)) {
            return 20;
        }
        return 0;
    }

    private double calculateLocationScore(Technician technician, String crRegion, List<String> reasons) {
        if (matches(technician.getRegion(), crRegion)) {
            reasons.add("Same region as CR");
            return 15;
        }
        return 0;
    }

    private double calculateSkillScore(Technician technician,
                                       String crDomain,
                                       String crChangeType,
                                       List<String> reasons) {
        String specialization = normalize(technician.getSpecialization());
        String domain = normalize(crDomain);

        if (!domain.isBlank() && specialization.contains(domain)) {
            reasons.add(crDomain + " specialization match");
            return 10;
        }

        String certifications = normalize(technician.getCertifications());
        if (!domain.isBlank() && certifications.contains(domain)) {
            reasons.add(crDomain + " certification match");
            return 6;
        }

        String changeType = normalize(crChangeType);
        if (!changeType.isBlank() && certifications.contains(changeType)) {
            reasons.add(crChangeType + " certification match");
            return 6;
        }

        return 0;
    }

    private double calculateExperienceScore(Technician technician, List<String> reasons) {
        int experienceYears = technician.getExperienceYears() == null ? 0 : technician.getExperienceYears();
        if (experienceYears > 0) {
            reasons.add(experienceYears + " years of experience");
        }
        return Math.min(experienceYears, 10) / 10.0 * 5.0;
    }

    private String buildRecommendationReason(List<String> reasons, double score) {
        if (reasons == null || reasons.isEmpty()) {
            return "Recommended with a score of " + formatScore(score)
                    + " based on the current recommendation criteria.";
        }

        List<String> explanationParts = reasons.stream()
                .map(this::toRecommendationReasonPart)
                .filter(part -> !part.isBlank())
                .toList();

        if (explanationParts.isEmpty()) {
            return "Recommended with a score of " + formatScore(score)
                    + " based on the current recommendation criteria.";
        }

        return "Recommended because " + joinReasonParts(explanationParts) + ".";
    }

    private String toRecommendationReasonPart(String reason) {
        if (reason == null || reason.isBlank()) {
            return "";
        }
        if ("Available during requested maintenance window".equals(reason)) {
            return "the technician is available during the maintenance window";
        }
        if ("Same region as CR".equals(reason)) {
            return "operates in the same region as the change request";
        }
        if (reason.endsWith(" years of experience")) {
            return "has " + reason.replace(" years of experience", " years of relevant experience");
        }
        if ("Overlapping scheduled CR during requested maintenance window".equals(reason)) {
            return "has an overlapping scheduled change request during the maintenance window";
        }
        if (reason.endsWith(" specialization match")) {
            return "has a matching " + reason.replace(" specialization match", "") + " specialization";
        }
        if (reason.endsWith(" certification match")) {
            return "has a matching " + reason.replace(" certification match", "") + " certification";
        }
        return reason.substring(0, 1).toLowerCase() + reason.substring(1);
    }

    private String joinReasonParts(List<String> parts) {
        if (parts.size() == 1) {
            return parts.get(0);
        }
        if (parts.size() == 2) {
            return parts.get(0) + " and " + parts.get(1);
        }

        return String.join(", ", parts.subList(0, parts.size() - 1))
                + ", and " + parts.get(parts.size() - 1);
    }

    private String formatScore(double score) {
        if (score == Math.rint(score)) {
            return String.valueOf((int) score);
        }
        return String.valueOf(score);
    }

    private boolean matches(String left, String right) {
        String normalizedLeft = normalize(left);
        return !normalizedLeft.isBlank() && normalizedLeft.equals(normalize(right));
    }

    private String normalize(String value) {
        return value == null ? "" : value.trim().toUpperCase();
    }

    private String asString(Object value) {
        return value == null ? null : value.toString();
    }

    private LocalDateTime asLocalDateTime(Object value) {
        if (value == null) {
            return null;
        }
        if (value instanceof LocalDateTime localDateTime) {
            return localDateTime;
        }

        String text = value.toString();
        try {
            return LocalDateTime.parse(text);
        } catch (DateTimeParseException ex) {
            return LocalDateTime.parse(text.replace("Z", ""));
        }
    }

    private double round(double value) {
        return Math.round(value * 100.0) / 100.0;
    }
}
