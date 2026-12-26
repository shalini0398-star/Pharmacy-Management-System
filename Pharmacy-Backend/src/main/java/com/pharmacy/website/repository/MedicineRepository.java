package com.pharmacy.website.repository;

import com.pharmacy.website.entity.Medicine;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface MedicineRepository extends JpaRepository<Medicine, Long> {

    List<Medicine> findByNameContainingIgnoreCase(String name);

    // Every medicine (used by the admin panel)
    @Query("select m from Medicine m where lower(m.name) like lower(concat('%', :keyword, '%'))")
    Page<Medicine> search(@Param("keyword") String keyword, Pageable pageable);

    // Only medicines that are for sale, optionally inside one category (used by the store)
    @Query("select m from Medicine m left join m.category c "
            + "where lower(m.name) like lower(concat('%', :keyword, '%')) "
            + "and upper(m.saleStatus) = 'AVAILABLE' "
            + "and (:categoryId is null or c.id = :categoryId)")
    Page<Medicine> searchStore(
            @Param("keyword") String keyword,
            @Param("categoryId") Long categoryId,
            Pageable pageable);

    // Medicines that are running out (admin dashboard)
    List<Medicine> findByStockLessThanEqualAndSaleStatusIgnoreCaseOrderByStockAsc(
            int stock, String saleStatus);
}
