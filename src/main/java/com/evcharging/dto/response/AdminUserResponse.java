package com.evcharging.dto.response;

import com.evcharging.entity.Role;
import lombok.*;
import java.time.LocalDateTime;

@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class AdminUserResponse {
    private Long id;
    private String name;
    private String email;
    private String phone;
    private Role role;
    private String avatarUrl;
    private Boolean banned;
    private String banReason;
    private String locale;
    private Boolean darkMode;
    private LocalDateTime createdAt;
}
