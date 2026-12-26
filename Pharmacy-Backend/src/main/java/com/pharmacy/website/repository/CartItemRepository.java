package com.pharmacy.website.repository;
import com.pharmacy.website.entity.CartItem;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.*; public interface CartItemRepository extends JpaRepository<CartItem,Long>{
    List<CartItem> findByCartId(Long cartId); Optional<CartItem> findByCartIdAndMedicineId(Long cartId,Long medicineId);
}
