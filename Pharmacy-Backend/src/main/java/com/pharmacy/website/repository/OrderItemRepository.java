package com.pharmacy.website.repository; import com.pharmacy.website.entity.OrderItem; import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface OrderItemRepository extends JpaRepository<OrderItem,Long>{

}
