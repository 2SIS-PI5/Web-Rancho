import style from "./css/Funcionarios.module.css";
import CardFuncionario from "./components/CardFuncionario";
import ModalFuncionario from "./components/ModalFuncionario";
import ModalExcluirFuncionario from "./components/ModalExcluirFuncionario";
import api from "../../services/api";

import { Plus, Search, CheckCircle2, AlertCircle, X } from "lucide-react";
import { useEffect, useState } from "react";

function Funcionarios() {
  function abrirModalExcluir(funcionario) {
    setFuncionarioExcluir(funcionario);
    setModalExcluirAberto(true);
  }

  function fecharModalExcluir() {
    setModalExcluirAberto(false);
    setFuncionarioExcluir(null);
  }

  function abrirModalEdicao(funcionario) {
    setFuncionarioSelecionado(funcionario);
    setModalAberto(true);
  }

  function abrirModalAdicionar() {
    setFuncionarioSelecionado(null);
    setModalAberto(true);
  }

  function fecharModal() {
    setModalAberto(false);
    setFuncionarioSelecionado(null);
  }

  const [areaSelecionada, setAreaSelecionada] = useState("Todas");
  const [modalAberto, setModalAberto] = useState(false);
  const [funcionarioSelecionado, setFuncionarioSelecionado] = useState(null);
  const [funcionarioExcluir, setFuncionarioExcluir] = useState(null);
  const [modalExcluirAberto, setModalExcluirAberto] = useState(false);

  const [funcionarios, setFuncionarios] = useState([]);
  const [setores, setSetores] = useState([]);
  const [busca, setBusca] = useState("");
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");
  const [mensagem, setMensagem] = useState("");

  function mapearFuncionario(funcionario) {
    return { ...funcionario, area: funcionario.setor };
  }

  async function buscarDados() {
    setCarregando(true);
    setErro("");

    try {
      const [funcionariosResposta, setoresResposta] = await Promise.all([
        api.get("/funcionarios"),
        api.get("/funcionarios/setores")
      ]);

      setFuncionarios(funcionariosResposta.data.map(mapearFuncionario));
      setSetores(setoresResposta.data);

    } catch (error) {
      console.error("Erro ao carregar funcionários:", error);

      if (error.response) {
        const status = error.response.status;

        if (status === 404) {
          setErro(
            `Endpoint não encontrado: ${error.response.data?.path || "verifique as rotas do backend"}.`
          );
        } else {
          setErro(
            error.response.data?.message ||
            error.response.data?.error ||
            `Erro ao carregar funcionários. Código HTTP: ${status}.`
          );
        }
      } else if (error.request) {
        setErro("Não foi possível obter uma resposta do servidor.");
      } else {
        setErro("Ocorreu um erro ao carregar os funcionários.");
      }
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    buscarDados();
  }, []);

  const funcionariosVisiveis = funcionarios.filter((funcionario) =>
    funcionario.status !== "INATIVO" &&
    (areaSelecionada === "Todas" || funcionario.area === areaSelecionada) &&
    funcionario.nome.toLowerCase().includes(busca.toLowerCase())
  );

  return (
    <>
      <div className={style.headerFuncionarios}>
        <div className={style.tituloFuncionarios}><h1>Funcionários</h1><p>Gerencie o cadastro dos funcionários</p></div>
        <div className={style.btnAdicionarFuncionario}><button onClick={() => abrirModalAdicionar()}><Plus /><p>Adicionar Funcionário</p></button></div>
      </div>
      <div className={style.containerFuncionarios}>
        <div className={style.inputPesquisa}>
          <Search />
          <input type="text" placeholder="Buscar funcionário por nome..." value={busca} onChange={(e) => setBusca(e.target.value)} />
        </div>
        <div className={style.areaFiltroFuncionarios}>
          <p>Filtrar por Área</p>
          <div className={style.btnsFiltros}>
            <button
              className={areaSelecionada === "Todas" ? style.filtroAtivo : ""}
              onClick={() => setAreaSelecionada("Todas")}>
              Todas as Áreas
            </button>

            {setores.map((setor) => <button key={setor.id} className={areaSelecionada === setor.nome ? style.filtroAtivo : ""} onClick={() => setAreaSelecionada(setor.nome)}>{setor.nome}</button>)}
          </div>
        </div>
        <div className={style.containerCardFuncionarios}>
          {carregando && <p>Carregando funcionários...</p>}
          {!carregando && erro && <p>{erro}</p>}
          {!carregando && !erro && funcionariosVisiveis.length === 0 && <p>Nenhum funcionário encontrado.</p>}
          {!carregando && !erro && funcionariosVisiveis.map((f) => (
            <CardFuncionario
              key={f.id}
              nome={f.nome}
              area={f.area}
              mediaAvaliacao={f.mediaAvaliacao}
              qtdAvaliacoes={f.quantidadeAvaliacoes}
              telefone={f.telefone}
              email={f.email}
              cep={f.cep}
              distanciaKm={f.distanciaKm}
              chavePix={f.chavePix}
              valorDiaria={f.valorDiaria}
              ajudaTransporte={f.ajudaTransporte}
              onEditar={() => abrirModalEdicao(f)}
              onExcluir={() => abrirModalExcluir(f)}
            />
          ))}
        </div>
      </div>
      <ModalFuncionario aberto={modalAberto} onFechar={fecharModal} funcionario={funcionarioSelecionado} setores={setores} onSalvo={() => { setMensagem(funcionarioSelecionado ? "Funcionário atualizado com sucesso." : "Funcionário criado com sucesso."); buscarDados(); }} onErro={(erro) => setErro(erro)} />
      <ModalExcluirFuncionario aberto={modalExcluirAberto} onFechar={fecharModalExcluir} funcionario={funcionarioExcluir}
        onConfirmar={async () => { await api.put(`/funcionarios/${funcionarioExcluir.id}/desativar`); setMensagem("Funcionário deletado com sucesso."); await buscarDados(); fecharModalExcluir(); }}
        onErro={(erro) => setErro(erro)}
      />

      {mensagem && (
        <div className={style.mensagemSucesso} role="status">
          <CheckCircle2 size={20} />
          <span>{mensagem}</span>
          <button
            type="button"
            onClick={() => setMensagem("")}
            aria-label="Fechar alerta"
          >
            <X size={18} />
          </button>
        </div>
      )}

      {erro && (
        <div className={style.mensagemErro} role="alert">
          <AlertCircle size={20} />
          <span>{erro}</span>
          <button
            type="button"
            onClick={() => setErro("")}
            aria-label="Fechar alerta"
          >
            <X size={18} />
          </button>
        </div>
      )}
    </>
  )
}
export default Funcionarios;
