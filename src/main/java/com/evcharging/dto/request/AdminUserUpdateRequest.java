package com.evcharging.dto.request;

import com.evcharging.entity.Role;
import lombok.*;

@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class AdminUserUpdateRequest {
    private Role role;
    private Boolean banned;
    private String banReason;
}
