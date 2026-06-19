package com.telecom.runbook.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.time.LocalDateTime;
import java.util.Optional;

import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.telecom.runbook.client.ChangeRequestClient;
import com.telecom.runbook.dto.RunbookEditRequestDTO;
import com.telecom.runbook.entity.GeneratedRunbook;
import com.telecom.runbook.mapper.RunbookMapper;
import com.telecom.runbook.repository.GeneratedRunbookRepository;
import com.telecom.runbook.validator.RunbookEditValidator;

class RunbookServiceImplTest {

    private final ObjectMapper objectMapper = new ObjectMapper();
    private final GeneratedRunbookRepository repository = mock(GeneratedRunbookRepository.class);
    private final RunbookServiceImpl service = new RunbookServiceImpl(
            repository,
            mock(ChangeRequestClient.class),
            mock(RunbookMapper.class),
            objectMapper,
            new RunbookEditValidator()
    );

    @Test
    void editRunbookPreservesGeneratedJsonSchemaAndMetadata() throws Exception {
        GeneratedRunbook existing = new GeneratedRunbook();
        existing.setRunbookId("a02bde9c-08ee-42a2-8621-34548a210b91");
        existing.setCrId("CR-123");
        existing.setTitle("Core Router Upgrade");
        existing.setGeneratedAt(LocalDateTime.of(2026, 6, 1, 10, 0));
        existing.setGeneratedBy("agent");
        existing.setRagSources("[\"kb-1\"]");
        existing.setRiskLevel("HIGH");
        existing.setBlastRadius("REGIONAL");
        existing.setEstimatedDurationMins(90);
        existing.setRiskNotes("{\"summary\":\"existing risk\"}");
        existing.setPreChecks("[]");
        existing.setExecutionSteps("[]");
        existing.setValidationSteps("[]");
        existing.setRollbackSteps("[]");
        existing.setMonitoringGuidance("{}");
        existing.setEscalationConditions("[]");

        when(repository.findById(existing.getRunbookId())).thenReturn(Optional.of(existing));
        when(repository.saveAndFlush(any(GeneratedRunbook.class))).thenAnswer(invocation -> invocation.getArgument(0));

        RunbookEditRequestDTO request = RunbookEditRequestDTO.builder()
                .runbookId(existing.getRunbookId())
                .title("Core Router Upgrade TEST")
                .editedBy("approver")
                .riskNotes(json("{\"summary\":\"updated risk\"}"))
                .preChecks(canonicalSteps())
                .executionSteps(canonicalSteps())
                .validationSteps(canonicalSteps())
                .rollbackSteps(canonicalSteps())
                .monitoringGuidance(json("{\"watch\":\"interfaces\"}"))
                .escalationConditions(json("[{\"condition\":\"packet loss above threshold\"}]"))
                .build();

        service.editRunbook(request);

        ArgumentCaptor<GeneratedRunbook> captor = ArgumentCaptor.forClass(GeneratedRunbook.class);
        verify(repository).saveAndFlush(captor.capture());

        GeneratedRunbook saved = captor.getValue();
        assertThat(saved.getTitle()).isEqualTo("Core Router Upgrade TEST");
        assertThat(saved.getGeneratedAt()).isEqualTo(LocalDateTime.of(2026, 6, 1, 10, 0));
        assertThat(saved.getGeneratedBy()).isEqualTo("agent");
        assertThat(saved.getRagSources()).isEqualTo("[\"kb-1\"]");
        assertThat(saved.getRiskLevel()).isEqualTo("HIGH");
        assertThat(saved.getBlastRadius()).isEqualTo("REGIONAL");
        assertThat(saved.getEstimatedDurationMins()).isEqualTo(90);
        assertThat(saved.getEditedBy()).isEqualTo("approver");
        assertThat(saved.getEditedAt()).isNotNull();

        assertCanonicalStepSchema(saved.getPreChecks());
        assertCanonicalStepSchema(saved.getExecutionSteps());
        assertCanonicalStepSchema(saved.getValidationSteps());
        assertCanonicalStepSchema(saved.getRollbackSteps());
        assertThat(objectMapper.readTree(saved.getEscalationConditions()).get(0).has("condition")).isTrue();
    }

    private JsonNode canonicalSteps() throws Exception {
        return json("""
                [
                  {
                    "action": "Verify maintenance window",
                    "step_number": 1,
                    "expected_output": "Window is active",
                    "rollback_action": "Stop change",
                    "timeout_seconds": 60
                  }
                ]
                """);
    }

    private JsonNode json(String value) throws Exception {
        return objectMapper.readTree(value);
    }

    private void assertCanonicalStepSchema(String value) throws Exception {
        JsonNode step = objectMapper.readTree(value).get(0);
        assertThat(step.has("action")).isTrue();
        assertThat(step.has("step_number")).isTrue();
        assertThat(step.has("expected_output")).isTrue();
        assertThat(step.has("rollback_action")).isTrue();
        assertThat(step.has("timeout_seconds")).isTrue();
        assertThat(step.has("title")).isFalse();
        assertThat(step.has("description")).isFalse();
        assertThat(step.has("stepNumber")).isFalse();
    }
}
