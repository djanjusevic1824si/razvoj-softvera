package org.example.razvojsoftvera.responses;

import org.example.razvojsoftvera.model.StatusRada;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record MojRadResponse(
        Long radId,
        String predmet,
        String rok,
        String nazivZadatka,
        String grupa,
        LocalDateTime pocetakIzrade,
        StatusRada statusRada,
        BigDecimal poeni
) {}