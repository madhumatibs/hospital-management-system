
package com.hospital.service;

import java.util.List;

public interface CrudService<T> {

    // Create a new record
    T create(T entity);

    // Retrieve all records
    List<T> findAll();

    // Retrieve a record by ID
    T findById(Integer id);

    // Update an existing record
    T update(Integer id, T entity);

    // Delete a record by ID
    void delete(Integer id);
}
