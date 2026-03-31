package com.evcharging.repository;

import com.evcharging.entity.Station;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface StationRepository extends JpaRepository<Station, Long> {

    @EntityGraph(attributePaths = {"slots", "owner"})
    Page<Station> findAll(Pageable pageable);

    @EntityGraph(attributePaths = {"slots", "owner"})
    Optional<Station> findById(Long id);

    Page<Station> findByOwnerId(Long ownerId, Pageable pageable);

    @Query(value = """
            SELECT s.id FROM stations s
            WHERE (
                6371 * acos(
                    LEAST(1.0, cos(radians(:lat)) * cos(radians(s.latitude))
                    * cos(radians(s.longitude) - radians(:lng))
                    + sin(radians(:lat)) * sin(radians(s.latitude)))
                )
            ) <= :radius
            ORDER BY (
                6371 * acos(
                    LEAST(1.0, cos(radians(:lat)) * cos(radians(s.latitude))
                    * cos(radians(s.longitude) - radians(:lng))
                    + sin(radians(:lat)) * sin(radians(s.latitude)))
                )
            )
            """, nativeQuery = true)
    List<Long> findNearbyStationIds(
            @Param("lat") Double latitude,
            @Param("lng") Double longitude,
            @Param("radius") Double radiusInKm
    );

    @EntityGraph(attributePaths = {"slots", "owner"})
    @Query("SELECT s FROM Station s WHERE s.id IN :ids")
    List<Station> findAllByIdWithGraph(@Param("ids") List<Long> ids);

    @EntityGraph(attributePaths = {"slots", "owner"})
    @Query("SELECT s FROM Station s WHERE LOWER(s.name) LIKE LOWER(CONCAT('%', :keyword, '%')) " +
           "OR LOWER(s.address) LIKE LOWER(CONCAT('%', :keyword, '%'))")
    Page<Station> searchByKeyword(@Param("keyword") String keyword, Pageable pageable);
}
