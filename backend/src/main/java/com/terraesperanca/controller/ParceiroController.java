package com.terraesperanca.controller;

import com.terraesperanca.exception.CnpjDuplicadoException;
import com.terraesperanca.exception.CnpjInvalidoException;
import com.terraesperanca.model.Parceiro;
import com.terraesperanca.model.Usuario;
import com.terraesperanca.service.ParceiroService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/**
 * Controller: Parceiro
 * Expõe endpoints REST para RF01.
 *
 * Todos os endpoints exigem autenticação (configurado no Spring Security).
 * A anotação @AuthenticationPrincipal injeta o usuário da sessão atual —
 * garantindo a pré-condição "Usuário autenticado" dos requisitos.
 */
@RestController
@RequestMapping("/api/parceiros")
public class ParceiroController {

    private final ParceiroService parceiroService;

    public ParceiroController(ParceiroService parceiroService) {
        this.parceiroService = parceiroService;
    }

    /**
     * POST /api/parceiros
     * RF01 – Fluxo Principal: cadastrar empresa parceira.
     */
    @PostMapping
    public ResponseEntity<?> cadastrar(
            @Valid @RequestBody Parceiro parceiro,
            @AuthenticationPrincipal Usuario usuarioLogado) {

        try {
            Parceiro salvo = parceiroService.cadastrar(parceiro, usuarioLogado);
            return ResponseEntity
                    .status(HttpStatus.CREATED)
                    .body(Map.of(
                            "mensagem", "Empresa cadastrada com sucesso",
                            "id", salvo.getId()
                    ));

        } catch (CnpjInvalidoException e) {
            // FA02 / RN03: dados inválidos
            return ResponseEntity
                    .status(HttpStatus.UNPROCESSABLE_ENTITY)
                    .body(Map.of("erro", e.getMessage()));

        } catch (CnpjDuplicadoException e) {
            // FA01: CNPJ já cadastrado
            return ResponseEntity
                    .status(HttpStatus.CONFLICT)
                    .body(Map.of("erro", e.getMessage()));
        }
    }

    /**
     * GET /api/parceiros
     * Lista todas as empresas ativas.
     */
    @GetMapping
    public ResponseEntity<List<Parceiro>> listar() {
        return ResponseEntity.ok(parceiroService.listarAtivos());
    }

    /**
     * GET /api/parceiros/{id}
     * Busca empresa por ID (pré-condição para RF02, RF03, RF04).
     */
    @GetMapping("/{id}")
    public ResponseEntity<Parceiro> buscarPorId(@PathVariable Long id) {
        return ResponseEntity.ok(parceiroService.buscarPorId(id));
    }
}
