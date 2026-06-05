package com.terraesperanca.service;

import com.terraesperanca.exception.CnpjDuplicadoException;
import com.terraesperanca.exception.CnpjInvalidoException;
import com.terraesperanca.model.Parceiro;
import com.terraesperanca.model.Usuario;
import com.terraesperanca.repository.ParceiroRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * Serviço de Parceiros.
 * Concentra as regras de negócio de RF01.
 */
@Service
public class ParceiroService {

    private final ParceiroRepository parceiroRepository;

    public ParceiroService(ParceiroRepository parceiroRepository) {
        this.parceiroRepository = parceiroRepository;
    }

    /**
     * Cadastra uma nova empresa parceira.
     * RF01 – Fluxo Principal.
     *
     * @param parceiro objeto com os dados preenchidos
     * @param usuarioResponsavel usuário logado (RN: rastreabilidade)
     * @return Parceiro salvo
     * @throws CnpjInvalidoException  se o CNPJ não passar na validação (RN03)
     * @throws CnpjDuplicadoException se o CNPJ já estiver cadastrado (RN02, FA01)
     */
    @Transactional
    public Parceiro cadastrar(Parceiro parceiro, Usuario usuarioResponsavel) {

        String cnpjSomenteDigitos = parceiro.getCnpj().replaceAll("[^0-9]", "");
        parceiro.setCnpj(cnpjSomenteDigitos);

        // RN03: valida dígito verificador
        if (!validarCnpj(cnpjSomenteDigitos)) {
            throw new CnpjInvalidoException("CNPJ inválido: " + parceiro.getCnpj());
        }

        // RN02 / FA01: CNPJ deve ser único
        if (parceiroRepository.existsByCnpj(cnpjSomenteDigitos)) {
            throw new CnpjDuplicadoException("CNPJ já cadastrado: " + parceiro.getCnpj());
        }

        parceiro.setUsuario(usuarioResponsavel);
        parceiro.setStatus(true);

        return parceiroRepository.save(parceiro);
    }

    /**
     * Lista todas as empresas ativas.
     */
    public List<Parceiro> listarAtivos() {
        return parceiroRepository.findAll()
                .stream()
                .filter(Parceiro::isStatus)
                .toList();
    }

    /**
     * Busca parceiro por ID.
     */
    public Parceiro buscarPorId(Long id) {
        return parceiroRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Parceiro não encontrado: " + id));
    }

    // ── Validação de CNPJ (RN03) ──────────────────────────────

    /**
     * Valida o CNPJ pelo algoritmo oficial da Receita Federal.
     * Recebe string apenas com os 14 dígitos numéricos.
     */
    public static boolean validarCnpj(String cnpj) {
        if (cnpj == null || cnpj.length() != 14 || cnpj.matches("(\\d)\\1{13}")) {
            return false;
        }

        int[] peso1 = {5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2};
        int[] peso2 = {6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2};

        int d1 = calcularDigito(cnpj, peso1);
        int d2 = calcularDigito(cnpj, peso2);

        return cnpj.charAt(12) - '0' == d1 && cnpj.charAt(13) - '0' == d2;
    }

    private static int calcularDigito(String cnpj, int[] pesos) {
        int soma = 0;
        for (int i = 0; i < pesos.length; i++) {
            soma += (cnpj.charAt(i) - '0') * pesos[i];
        }
        int resto = soma % 11;
        return (resto < 2) ? 0 : (11 - resto);
    }
}
