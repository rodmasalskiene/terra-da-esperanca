package com.terraesperanca.exception;

// FA01 – CNPJ já cadastrado (RF01)
public class CnpjDuplicadoException extends RuntimeException {
    public CnpjDuplicadoException(String mensagem) {
        super(mensagem);
    }
}
