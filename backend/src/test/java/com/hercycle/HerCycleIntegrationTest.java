package com.hercycle;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.hercycle.dto.*;
import com.hercycle.entity.FlowIntensity;
import com.hercycle.entity.PainIntensity;
import com.hercycle.entity.SymptomType;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.time.LocalDate;
import java.util.Set;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class HerCycleIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void fullWorkflowAndUserIsolation() throws Exception {
        // 1. Register User A
        RegisterRequest regA = new RegisterRequest("Alice Johnson", "alice@example.com", "Password123!", "Password123!");
        MvcResult resA = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(regA)))
                .andExpect(status().isCreated())
                .andReturn();
        String tokenA = objectMapper.readTree(resA.getResponse().getContentAsString()).get("token").asText();

        // 2. Register User B
        RegisterRequest regB = new RegisterRequest("Beth Smith", "beth@example.com", "Password123!", "Password123!");
        MvcResult resB = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(regB)))
                .andExpect(status().isCreated())
                .andReturn();
        String tokenB = objectMapper.readTree(resB.getResponse().getContentAsString()).get("token").asText();

        // 3. User A logs a period
        LocalDate start1 = LocalDate.now().minusDays(35);
        LocalDate end1 = start1.plusDays(4);
        PeriodRequest periodReq = new PeriodRequest(start1, end1, null, FlowIntensity.MODERATE, true, null, "First cycle");

        MvcResult periodRes = mockMvc.perform(post("/api/periods")
                        .header("Authorization", "Bearer " + tokenA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(periodReq)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.bleedingDurationDays").value(5))
                .andReturn();
        long periodIdA = objectMapper.readTree(periodRes.getResponse().getContentAsString()).get("id").asLong();

        // 4. User B must NOT be able to access or delete User A's period
        mockMvc.perform(get("/api/periods/" + periodIdA)
                        .header("Authorization", "Bearer " + tokenB))
                .andExpect(status().isNotFound());

        mockMvc.perform(delete("/api/periods/" + periodIdA)
                        .header("Authorization", "Bearer " + tokenB))
                .andExpect(status().isNotFound());

        // 5. User A logs a daily symptom
        SymptomRequest symReq = new SymptomRequest(
                start1.plusDays(1),
                PainIntensity.SEVERE,
                Set.of(SymptomType.LOWER_ABDOMINAL_PAIN, SymptomType.CRAMPS),
                start1,
                start1.plusDays(2),
                false,
                true,
                false,
                true,
                periodIdA,
                null,
                "Needed heating pad"
        );

        mockMvc.perform(post("/api/symptoms")
                        .header("Authorization", "Bearer " + tokenA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(symReq)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.painIntensity").value("SEVERE"));

        // 6. Search by painIntensity=SEVERE for User A returns the symptom
        MvcResult searchRes = mockMvc.perform(get("/api/search/records")
                        .param("painIntensity", "SEVERE")
                        .header("Authorization", "Bearer " + tokenA))
                .andExpect(status().isOk())
                .andReturn();
        JsonNode searchJson = objectMapper.readTree(searchRes.getResponse().getContentAsString());
        assertThat(searchJson.get("totalSymptomsMatched").asLong()).isEqualTo(1L);

        // 7. Dashboard & Analytics & Calendar work for User A
        mockMvc.perform(get("/api/dashboard")
                        .header("Authorization", "Bearer " + tokenA))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.userName").value("Alice Johnson"));

        mockMvc.perform(get("/api/analytics/yearly")
                        .param("year", String.valueOf(start1.getYear()))
                        .header("Authorization", "Bearer " + tokenA))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalPeriodsRecorded").value(1));

        mockMvc.perform(get("/api/calendar")
                        .param("year", String.valueOf(start1.getYear()))
                        .param("month", String.valueOf(start1.getMonthValue()))
                        .header("Authorization", "Bearer " + tokenA))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.days").isArray());
    }
}
