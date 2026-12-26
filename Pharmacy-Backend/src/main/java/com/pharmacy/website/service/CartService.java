package com.pharmacy.website.service;

import com.pharmacy.website.entity.Cart;
import com.pharmacy.website.entity.CartItem;
import com.pharmacy.website.entity.Medicine;
import com.pharmacy.website.entity.User;
import com.pharmacy.website.repository.CartItemRepository;
import com.pharmacy.website.repository.CartRepository;
import com.pharmacy.website.repository.MedicineRepository;
import com.pharmacy.website.repository.UserRepository;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@Service
public class CartService {

    // Same limit as the website (src/constants/cart.js)
    public static final int MAX_PER_MEDICINE = 6;

    private final CartRepository carts;
    private final CartItemRepository items;
    private final UserRepository users;
    private final MedicineRepository medicines;

    public CartService(
            CartRepository carts,
            CartItemRepository items,
            UserRepository users,
            MedicineRepository medicines) {
        this.carts = carts;
        this.items = items;
        this.users = users;
        this.medicines = medicines;
    }

    public Cart getOrCreate(Long uid) {

        User u = users.findById(uid)
                .orElseThrow(() -> new RuntimeException("User not found"));

        return carts.findByUserId(uid).orElseGet(() -> {
            Cart c = new Cart();
            c.setUser(u);
            return carts.save(c);
        });
    }

    public Map<String, Object> response(Long uid) {

        Cart c = getOrCreate(uid);

        List<CartItem> list = items.findByCartId(c.getId());

        BigDecimal total = list.stream()
                .map(CartItem::getSubTotal)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        return Map.of("id", c.getId(), "items", list, "totalAmount", total);
    }

    public Map<String, Object> add(Long uid, Long mid, int q) {

        if (q <= 0) {
            throw new RuntimeException("Quantity must be greater than 0");
        }

        Cart c = getOrCreate(uid);

        Medicine m = medicines.findById(mid)
                .orElseThrow(() -> new RuntimeException("Medicine not found"));

        if (!"AVAILABLE".equalsIgnoreCase(m.getSaleStatus())) {
            throw new RuntimeException("Medicine is not available for online sale");
        }

        CartItem i = items.findByCartIdAndMedicineId(c.getId(), mid).orElse(null);

        int newQuantity = (i == null ? 0 : i.getQuantity()) + q;

        if (newQuantity > MAX_PER_MEDICINE) {
            throw new RuntimeException(
                    "You can order at most " + MAX_PER_MEDICINE + " of one medicine");
        }

        if (newQuantity > m.getStock()) {
            throw new RuntimeException("Insufficient stock");
        }

        if (i == null) {
            i = new CartItem();
            i.setCart(c);
            i.setMedicine(m);
        }

        i.setQuantity(newQuantity);
        items.save(i);

        return response(uid);
    }

    public Map<String, Object> update(Long uid, Long mid, int q) {

        Cart c = getOrCreate(uid);

        CartItem i = items.findByCartIdAndMedicineId(c.getId(), mid)
                .orElseThrow(() -> new RuntimeException("Cart item not found"));

        if (q <= 0) {
            items.delete(i);
        } else {

            if (q > MAX_PER_MEDICINE) {
                throw new RuntimeException(
                        "You can order at most " + MAX_PER_MEDICINE + " of one medicine");
            }

            if (q > i.getMedicine().getStock()) {
                throw new RuntimeException("Insufficient stock");
            }

            i.setQuantity(q);
            items.save(i);
        }

        return response(uid);
    }

    public Map<String, Object> remove(Long uid, Long mid) {

        Cart c = getOrCreate(uid);

        items.findByCartIdAndMedicineId(c.getId(), mid).ifPresent(items::delete);

        return response(uid);
    }

    public Map<String, Object> clear(Long uid) {

        Cart c = getOrCreate(uid);

        items.deleteAll(items.findByCartId(c.getId()));

        return response(uid);
    }

    public List<CartItem> items(Long uid) {
        return items.findByCartId(getOrCreate(uid).getId());
    }
}
