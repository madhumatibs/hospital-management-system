
package com.hospital.controller;

import com.hospital.service.CrudService;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.beans.BeanUtils;

import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * Generic CRUD controller.
 * Accepts and returns DTOs instead of exposing persistence entities.
 */
public abstract class AbstractCrudController<T, D> {

    protected final CrudService<T> service;

    private final Class<T> entityType;
    private final Class<D> dtoType;

    protected AbstractCrudController(
            CrudService<T> service,
            Class<T> entityType,
            Class<D> dtoType) {

        this.service = service;
        this.entityType = entityType;
        this.dtoType = dtoType;
    }

    // Convert DTO to Entity
    protected T toEntity(D dto) {

        T entity = BeanUtils.instantiateClass(entityType);

        BeanUtils.copyProperties(dto, entity);

        return entity;
    }

    // Convert Entity to DTO
    protected D toDto(T entity) {

        D dto = BeanUtils.instantiateClass(dtoType);

        BeanUtils.copyProperties(entity, dto);

        return dto;
    }

    // Create record
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public D create(@Valid @RequestBody D dto) {

        T entity = toEntity(dto);

        T saved = service.create(entity);

        return toDto(saved);
    }

    // Get all records
    @GetMapping
    public List<D> all() {

        return service.findAll()
                .stream()
                .map(this::toDto)
                .toList();
    }

    // Get record by ID
    @GetMapping("/{id}")
    public D one(@PathVariable Integer id) {

        return toDto(service.findById(id));
    }

    // Update record
    @PutMapping("/{id}")
    public D update(
            @PathVariable Integer id,
            @Valid @RequestBody D dto) {

        T entity = toEntity(dto);

        T updated = service.update(id, entity);

        return toDto(updated);
    }

    // Delete record
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Integer id) {

        service.delete(id);
    }
}
