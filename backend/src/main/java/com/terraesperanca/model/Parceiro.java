package com.terraesperanca.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import java.time.LocalDateTime;

/**
 * Entidade: Parceiro (Empresa Parceira)
 * Ref: RF01 – Cadastro Detalhado de Parceiros
 */
@Entity
@Table(name = "parceiro")
public class Parceiro {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_parceiro")
    private Long id;

    @NotBlank(message = "Razão Social é obrigatória")
    @Size(max = 200)
    @Column(name = "razao_social", nullable = false)
    private String razaoSocial;

    /**
     * RN02: CNPJ deve ser único.
     * RN03: CNPJ deve ser validado (dígito verificador feito no Service).
     * Armazenado apenas com dígitos (14 chars), sem máscara.
     */
    @NotBlank(message = "CNPJ é obrigatório")
    @Size(min = 14, max = 14, message = "CNPJ deve conter 14 dígitos")
    @Column(name = "cnpj", nullable = false, unique = true, length = 14)
    private String cnpj;

    @NotBlank(message = "Ramo de Atividade é obrigatório")
    @Column(name = "ramo_atividade", nullable = false)
    private String ramoAtividade;

    @NotBlank(message = "Endereço é obrigatório")
    @Column(name = "endereco", nullable = false)
    private String endereco;

    @NotBlank(message = "Telefone é obrigatório")
    @Column(name = "telefone", nullable = false)
    private String telefone;

    @NotBlank(message = "E-mail é obrigatório")
    @Email(message = "E-mail inválido")
    @Column(name = "email", nullable = false)
    private String email;

    @Column(name = "data_cadastro", nullable = false, updatable = false)
    private LocalDateTime dataCadastro;

    @Column(name = "status", nullable = false)
    private boolean status = true;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "id_usuario", nullable = false)
    private Usuario usuario; // RN: usuário responsável pelo cadastro

    @PrePersist
    protected void prePersist() {
        this.dataCadastro = LocalDateTime.now();
    }

    // ── Getters e Setters ──────────────────────────────────────

    public Long getId() { return id; }

    public String getRazaoSocial() { return razaoSocial; }
    public void setRazaoSocial(String razaoSocial) { this.razaoSocial = razaoSocial; }

    public String getCnpj() { return cnpj; }
    public void setCnpj(String cnpj) { this.cnpj = cnpj; }

    public String getRamoAtividade() { return ramoAtividade; }
    public void setRamoAtividade(String ramoAtividade) { this.ramoAtividade = ramoAtividade; }

    public String getEndereco() { return endereco; }
    public void setEndereco(String endereco) { this.endereco = endereco; }

    public String getTelefone() { return telefone; }
    public void setTelefone(String telefone) { this.telefone = telefone; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public LocalDateTime getDataCadastro() { return dataCadastro; }

    public boolean isStatus() { return status; }
    public void setStatus(boolean status) { this.status = status; }

    public Usuario getUsuario() { return usuario; }
    public void setUsuario(Usuario usuario) { this.usuario = usuario; }
}
