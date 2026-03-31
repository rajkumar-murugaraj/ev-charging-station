package com.evcharging.dto.response;

import com.evcharging.entity.Role;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserResponse {

    private Long id;
    private String name;
    private String email;
    private String phone;
    private Role role;
    private String avatarUrl;
    private String locale;
    private Boolean darkMode;
    private LocalDateTime createdAt;
}
