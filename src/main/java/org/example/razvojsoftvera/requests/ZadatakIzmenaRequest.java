package org.example.razvojsoftvera.requests;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import org.springframework.web.multipart.MultipartFile;

public record ZadatakIzmenaRequest(
        @NotBlank String naziv,
        String opis,
        @Schema(type = "string", format = "binary") MultipartFile fajl
) {
}
