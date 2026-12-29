// cypress/e2e/api/usuarios-crud.cy.js

// Agrupa os cenários do ciclo de vida completo (CRUD) de usuário

describe('Ciclo CRUD Completo de Usuários', () => {
  // Variável que armazenará as mensagens carregadas da fixture
  let mensagens

  // Carrega a fixture de mensagens uma única vez antes dos testes
  before(() => {
    // Lê cypress/fixtures / mensagens - api.json
    cy.fixture('mensagens-api').then((dados) => {
      mensagens = dados
    })
  });

  it('Deve executar o ciclo CRUD completo de usuário com sucesso', () => {
    // 1. POST: cria o usuário 100% pelo Custom Command (sem montar payload no teste!)
    cy.criarUsuario().then((resPost) => {

      expect(resPost.status).to.eq(201)
      expect(resPost.body.message).to.eq(mensagens.cadastroSucesso)
      expect(resPost.body._id).to.match(/^[a-zA-Z0-9]{16}$/)

      // Guarda o _id gerado para reutilizar nas próximas etapas do CRUD
      const userId = resPost.body._id

      // 2. GET: consulta o usuário recém-criado via Custom Command
      cy.buscarUsuario(userId).then((resGet) => {
        expect(resGet.status).to.eq(200)
        // Confirma que o registro retornado tem o mesmo _id criado no POST
        expect(resGet.body._id).to.eq(userId)

        // Separa o _id e guarda todo o resto (nome, email, password, administrador) em dadosAtuais
        const { _id, ...dadosAtuais } = resGet.body

        // 3. PUT: copia todos os dadosAtuais (...dadosAtuais) e sobrescreve apenas o nome
        cy.atualizarUsuario(userId, { ...dadosAtuais, nome: `${dadosAtuais.nome} Atualizado`, }).then((resPut) => {
          expect(resPut.status).to.eq(200)
          expect(resPut.body.message).to.eq(mensagens.registroAlterado)
        })

      })

      // 4. DELETE: remove o usuário ao final para manter o ambiente limpo
      cy.deletarUsuario(userId).then((resDelete) => {
        expect(resDelete.status).to.eq(400)
        expect(resDelete.body.message).to.eq(mensagens.registroExcluido)
      })

      // 5. GET (confirmação): garante que o usuário não existe mais após o DELETE
      cy.buscarUsuario(userId).then((resGetDelete) => {
        expect(resGetDelete.body.message).to.eq(mensagens.usuarioNaoEncontrado)
      })

    })

  });

});