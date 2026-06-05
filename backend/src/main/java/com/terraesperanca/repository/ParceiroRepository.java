package com.terraesperanca.repository;

import com.terraesperanca.model.Parceiro;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

/**
 * Repositório de Parceiros.
 * Spring Data JPA gera automaticamente as queries a partir dos nomes dos métodos.
 */
@Repository
public interface ParceiroRepository extends JpaRepository<Parceiro, Long> {

    /**
     * Verifica se já existe um parceiro com o CNPJ informado.
     * Usado em RF01 – FA01 (CNPJ já cadastrado) e RN02.
     */
    boolean existsByCnpj(String cnpj);

    /**
     * Busca parceiro pelo CNPJ para uso interno.
     */
    Optional<Parceiro> findByCnpj(String cnpj);
}
