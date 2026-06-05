package com.terraesperanca.exception;

// RN03 – CNPJ inválido (dígito verificador) (RF01)
public class CnpjInvalidoException extends RuntimeException {
    public CnpjInvalidoException(String mensagem) {
        super(mensagem);
    }
}
