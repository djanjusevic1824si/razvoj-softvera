package org.example.razvojsoftvera.responses;

import java.time.LocalDateTime;

public record VremeResponse(LocalDateTime krajIzrade, LocalDateTime serverVreme) {}