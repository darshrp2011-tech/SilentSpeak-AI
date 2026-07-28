package com.silentspeek.service;

import com.silentspeek.model.Gesture;
import com.silentspeek.repository.GestureRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class GestureService {

    private final GestureRepository gestureRepository;

    public GestureService(GestureRepository gestureRepository) {
        this.gestureRepository = gestureRepository;
    }

    public List<Gesture> getAllGestures() {
        return gestureRepository.findAll();
    }

    public Optional<Gesture> getGestureById(Long id) {
        return gestureRepository.findById(id);
    }

    public Optional<Gesture> getGestureByName(String name) {
        return gestureRepository.findByName(name);
    }

    public Gesture addGesture(Gesture gesture) {
        if (gestureRepository.existsByName(gesture.getName())) {
            throw new RuntimeException("Gesture name already exists!");
        }
        return gestureRepository.save(gesture);
    }

    public void deleteGesture(Long id) {
        gestureRepository.deleteById(id);
    }

    public long getGestureCount() {
        return gestureRepository.count();
    }
}
