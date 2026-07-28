package com.silentspeek.repository;

import com.silentspeek.model.Gesture;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface GestureRepository extends JpaRepository<Gesture, Long> {
    Optional<Gesture> findByName(String name);
    boolean existsByName(String name);
}
