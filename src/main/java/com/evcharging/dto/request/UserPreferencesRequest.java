package com.evcharging.dto.request;

import lombok.*;

@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class UserPreferencesRequest {
    private String locale;
    private Boolean darkMode;
}
