# Bigode Banho e Tosa

Site de um banho e tosa de bairro (fictício, na Vila Isabel, Rio de Janeiro) com **agendamento pelo porte do bicho**, **carteirinha de cada pet** e um **painel da loja**. O visual parte da carteirinha de vacinação: folha amarela, capa verde, carimbo azul.

Projeto de portfólio de [Gabriel Oliveira](https://github.com/GabrielVeneza).

## O que tem

**Site** (`/`)
- Agendamento numa folha só: espécie → porte (cão P/M/G/GG) ou pelo (gato curto/longo) → serviço → dia → horário → dados
- Preço e duração saem do porte; horários que não comportam o serviço aparecem riscados
- Gato tem horário próprio (só de manhã, antes dos secadores dos cães)
- Ao confirmar, a folha leva o carimbo "Agendado" e abre a confirmação pronta no WhatsApp
- Tabela de preços, carteirinha de exemplo com vacinas e o lembrete que o tutor recebe

**Painel** (`/painel`)
- **Agenda** do dia por tosador, com as etapas agendado → no banho → secando → pronto e o "avisar tutor" no WhatsApp
- **Fichas**: dados, observações, vacinas (em dia, vence em, venceu) e últimos banhos de cada pet
- **Lembretes**: vacinas vencendo e banhos de retorno, com a mensagem pronta no WhatsApp

## Modo demonstração

Os dados ficam no `localStorage` do navegador e começam com pets e agendamentos de exemplo gerados de forma determinística. Nomes e telefones são inventados; os preços são valores de demonstração. "Restaurar exemplo" no painel volta ao estado inicial.

Fotos: Wikimedia Commons, em domínio público (CC0).

## Stack

React 19 · TypeScript · Vite · React Router · lucide-react · Archivo · Reenie Beanie

```bash
npm install
npm run dev
```
