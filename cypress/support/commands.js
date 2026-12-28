// Importa a instância do Faker configurada para Português (Brasil)

import { fakerPT_BR as faker } from '@faker-js/faker'
import * as allure from 'allure-js-commons'

// Função auxiliar (arrow function) para anexar detalhes da requisição e resposta no Allure
const anexarLogApi = (titulo, dados) => {
    allure.attachment(
        titulo,
        JSON.stringify(dados, null, 2),
        'application/json'
    )
}

// Comando customizado para criar usuário (POST /usuarios)
// "dados = {}" evita erro caso o comando seja chamado sem argumentos
Cypress.Commands.add('criarUsuario', (dados = {}) => {
    // Monta o payload usando o valor recebido em "dados" ou gerando via Faker com "??"
    const payload = {
        nome: dados.nome ?? faker.person.fullName(),
        email: dados.email ?? faker.internet.email(),
        password: dados.password ?? faker.internet.password({ length: 8 }),
        administrador: dados.administrador ?? 'true'
    }

    // Envia a requisição POST
    cy.request({
        method: 'POST',
        url: '/usuarios',
        body: payload,
        failOnStatusCode: false
    }).then((res) => {
        anexarLogApi(`POST /usuarios - Status ${res.status}`, {
            request: payload,
            status: res.status,
            response: res.body
        })
        cy.wrap(res)
    })

})

// Comando customizado para buscar usuário por ID (GET /usuarios/{id})
Cypress.Commands.add('buscarUsuario', (id) => {
    cy.request({
        method: 'GET',
        url: `/usuarios/${id}`,
        failOnStatusCode: false
    }).then((res) => {
        anexarLogApi(`GET /usuarios/${id} - Status ${res.status}`, {
            status: res.status,
            response: res.body
        })
        cy.wrap(res)
    })
})

// Comando customizado para atualizar usuário (PUT /usuarios/{id})
// "dados = {}" evita erro caso o comando seja chamado sem body
Cypress.Commands.add('atualizarUsuario', (id, dados = {}) => {
    cy.request({
        method: 'PUT',
        url: `/usuarios/${id}`,
        body: dados,
        failOnStatusCode: false
    }).then((res) => {
        anexarLogApi(`PUT /usuarios/${id} - Status ${res.status}`, {
            request: dados,
            status: res.status,
            response: res.body
        })
        cy.wrap(res)
    })
})

// Comando customizado para deletar usuário (DELETE /usuarios/{id})
Cypress.Commands.add('deletarUsuario', (id) => {
    cy.request({
        method: 'DELETE',
        url: `/usuarios/${id}`,
        failOnStatusCode: false
    }).then((res) => {
        anexarLogApi(`DELETE /usuarios/${id} - Status ${res.status}`, {
            status: res.status,
            response: res.body
        })
        cy.wrap(res)
    })
})