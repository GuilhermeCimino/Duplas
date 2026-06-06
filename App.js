import React, { useState, useEffect } from "react";
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  FlatList,
  Alert,
  Image,
  Modal,
  StatusBar,
} from "react-native";
import axios from "axios";
import TirarFoto from "./TirarFoto";

const CONFIG_IP = "192.168.0.84";
const API_URL = `http://${CONFIG_IP}/ProjetoDuplas/apiDuplas.php`;

export default function App() {
  const [nome, setNome] = useState("");
  const [parceiro, setParceiro] = useState("");
  const [curso, setCurso] = useState(""); // Alterado de torneio para curso
  const [nivel, setNivel] = useState("");
  const [foto, setFoto] = useState("");
  const [editId, setEditId] = useState(null);
  const [createdDate, setCreatedDate] = useState("");
  const [duplas, setDuplas] = useState([]);

  // Estados para o Modal de Visualização da Foto
  const [modalVisivel, setModalVisivel] = useState(false);
  const [fotoModal, setFotoModal] = useState("");

  const fetchDuplas = async () => {
    try {
      const response = await axios.get(API_URL);
      setDuplas(response.data);
    } catch (e) {
      console.log("Erro ao buscar dados do XAMPP.");
    }
  };

  useEffect(() => {
    fetchDuplas();
  }, []);

  const salvar = async () => {
    if (!nome || !parceiro) return Alert.alert("Aviso", "Preencha os nomes!");

    const duplaData = {
      nome_dupla: nome,
      integrante_2: parceiro,
      competicao: curso, // Mantido a chave do banco (competicao) para não quebrar a API, mas enviando o curso
      ranking: Number(nivel),
      data_criacao: editId
        ? createdDate
        : new Date().toLocaleDateString("pt-BR"),
      foto_dupla: foto,
    };

    try {
      if (editId) {
        await axios.put(`${API_URL}?id=${editId}`, duplaData);
      } else {
        await axios.post(API_URL, duplaData);
      }
      setNome("");
      setParceiro("");
      setCurso("");
      setNivel("");
      setFoto("");
      setEditId(null);
      setCreatedDate("");
      fetchDuplas();
      Alert.alert("Sucesso", "Dados salvos com sucesso!");
    } catch (e) {
      let mensagemErro = e.message;
      if (e.response) {
        mensagemErro = `Status: ${e.response.status} - ${JSON.stringify(e.response.data)}`;
      } else if (e.request) {
        mensagemErro = "Sem resposta do servidor. Verifique a rede ou o túnel.";
      }
      Alert.alert("Erro Técnico", mensagemErro);
    }
  };

  const editarDupla = (item) => {
    setNome(item.nome_dupla);
    setParceiro(item.integrante_2);
    setCurso(item.competicao); // Mapeia o campo do banco de volta para o estado curso
    setNivel(String(item.ranking));
    setFoto(item.foto_dupla || "");
    setCreatedDate(item.data_criacao || "");
    setEditId(item.id);
  };

  const cancelarEdicao = () => {
    setNome("");
    setParceiro("");
    setCurso("");
    setNivel("");
    setFoto("");
    setEditId(null);
    setCreatedDate("");
  };

  const deletarDupla = async (id) => {
    try {
      await axios.delete(`${API_URL}?id=${id}`);
      fetchDuplas();
    } catch (e) {
      Alert.alert("Erro", "Não foi possível apagar.");
    }
  };

  const abrirVisualizacao = (urlFoto) => {
    const fotoPadrao = "https://cdn-icons-png.flaticon.com/512/166/166258.png";
    setFotoModal(urlFoto && urlFoto !== "NULL" ? urlFoto : fotoPadrao);
    setModalVisivel(true);
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#f8fafc" />
      <Text style={styles.header}>Gestão de Duplas</Text>

      <FlatList
        ListHeaderComponent={
          <View style={styles.card}>
            <Text style={styles.cardTitle}>
              {editId ? "Editar Dupla" : "Nova Dupla"}
            </Text>

            <TextInput
              placeholder="Nome da Dupla"
              placeholderTextColor="#94a3b8"
              style={styles.input}
              value={nome}
              onChangeText={setNome}
            />
            <TextInput
              placeholder="Nome dos Integrantes"
              placeholderTextColor="#94a3b8"
              style={styles.input}
              value={parceiro}
              onChangeText={setParceiro}
            />
            <TextInput
              placeholder="Curso"
              placeholderTextColor="#94a3b8"
              style={styles.input}
              value={curso}
              onChangeText={setCurso}
            />
            <TextInput
              placeholder="Nível de Habilidade (1-10)"
              placeholderTextColor="#94a3b8"
              style={styles.input}
              value={nivel}
              onChangeText={setNivel}
              keyboardType="numeric"
            />

            <Text style={styles.labelFoto}>Foto da Dupla</Text>
            <TirarFoto setFotoVariavel={setFoto} fotoAtual={foto} />

            <TouchableOpacity style={styles.btn} onPress={salvar}>
              <Text style={styles.btnText}>
                {editId ? "ATUALIZAR CADASTRO" : "CADASTRAR DUPLA"}
              </Text>
            </TouchableOpacity>

            {editId ? (
              <TouchableOpacity
                style={[styles.btn, styles.cancelBtn]}
                onPress={cancelarEdicao}
              >
                <Text style={styles.btnText}>CANCELAR EDIÇÃO</Text>
              </TouchableOpacity>
            ) : null}
          </View>
        }
        data={duplas}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingBottom: 30 }}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <View style={styles.item}>
            <View style={styles.itemRow}>
              <Image
                source={{
                  uri:
                    item.foto_dupla && item.foto_dupla !== "NULL"
                      ? item.foto_dupla
                      : "https://cdn-icons-png.flaticon.com/512/166/166258.png",
                }}
                style={styles.avatar}
              />

              <View style={styles.infoContainer}>
                <Text style={styles.itemNome}>{item.nome_dupla}</Text>
                <Text style={styles.itemIntegrantes}>
                  Integrantes: {item.integrante_2}
                </Text>
                <Text style={styles.itemDetalhes}>
                  {item.competicao} • Nível {item.ranking}
                </Text>

                {/* Exibindo a data de criação estilizada */}
                <Text style={styles.itemData}>
                  Criado em: {item.data_criacao || "N/A"}
                </Text>

                <TouchableOpacity
                  onPress={() => abrirVisualizacao(item.foto_dupla)}
                  style={styles.viewFotoBtn}
                >
                  <Text style={styles.viewFotoText}>
                    👁️ Ver foto em tamanho real
                  </Text>
                </TouchableOpacity>
              </View>

              <View style={styles.actions}>
                <TouchableOpacity
                  style={[styles.actionButton, styles.editButton]}
                  onPress={() => editarDupla(item)}
                >
                  <Text style={styles.actionText}>Editar</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.actionButton, styles.deleteButton]}
                  onPress={() => deletarDupla(item.id)}
                >
                  <Text style={styles.actionText}>Apagar</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        )}
      />

      {/* MODAL DE VISUALIZAÇÃO DA FOTO */}
      <Modal visible={modalVisivel} transparent={true} animationType="fade">
        <View style={styles.modalContainer}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Visualização</Text>
            <Image source={{ uri: fotoModal }} style={styles.fotoGrande} />
            <TouchableOpacity
              style={styles.fecharBtn}
              onPress={() => setModalVisivel(false)}
            >
              <Text style={styles.btnText}>FECHAR</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

// 🌟 ESTILOS TOTALMENTE MODERNIZADOS E REVITALIZADOS 🌟
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8fafc", // Fundo cinza-azulado bem claro e moderno
    paddingHorizontal: 16,
    paddingTop: 20,
  },
  header: {
    fontSize: 24,
    fontWeight: "800",
    color: "#0f172a", // Slate 900 (Contraste alto, moderno)
    marginBottom: 20,
    textAlign: "center",
    letterSpacing: -0.5,
  },
  card: {
    backgroundColor: "#ffffff",
    padding: 20,
    borderRadius: 16, // Bordas mais arredondadas
    marginBottom: 24,
    // Sombra suave integrada (iOS e Android)
    shadowColor: "#0f172a",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 4,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#334155",
    marginBottom: 16,
  },
  input: {
    backgroundColor: "#f1f5f9", // Inputs levemente cinzas ao invés de linhas cruas
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 15,
    color: "#0f172a",
    marginBottom: 14,
  },
  labelFoto: {
    fontWeight: "600",
    color: "#475569",
    marginTop: 6,
    marginBottom: 10,
    fontSize: 14,
  },
  btn: {
    backgroundColor: "#4f46e5", // Roxo/Indigo moderno
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 16,
    shadowColor: "#4f46e5",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 3,
  },
  cancelBtn: {
    backgroundColor: "#ef4444", // Vermelho moderno
    shadowColor: "#ef4444",
    marginTop: 10,
  },
  btnText: {
    color: "#ffffff",
    fontWeight: "700",
    fontSize: 14,
    letterSpacing: 0.5,
  },
  item: {
    backgroundColor: "#ffffff",
    padding: 16,
    borderRadius: 14,
    marginBottom: 12,
    shadowColor: "#0f172a",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 8,
    elevation: 2,
    borderLeftWidth: 4,
    borderLeftColor: "#4f46e5", // Detalhe lateral acompanhando a cor principal
  },
  itemRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "#f1f5f9",
  },
  infoContainer: {
    flex: 1,
    marginLeft: 14,
  },
  itemNome: {
    fontSize: 16,
    fontWeight: "700",
    color: "#0f172a",
    marginBottom: 2,
  },
  itemIntegrantes: {
    fontSize: 13,
    color: "#475569",
    marginBottom: 2,
  },
  itemDetalhes: {
    fontSize: 12,
    fontWeight: "600",
    color: "#64748b",
    textTransform: "uppercase",
    letterSpacing: 0.3,
    marginBottom: 2,
  },
  itemData: {
    fontSize: 11,
    color: "#94a3b8", // Cor discreta para a data de criação
    fontStyle: "italic",
    marginBottom: 4,
  },
  viewFotoBtn: {
    marginTop: 2,
    alignSelf: "flex-start",
  },
  viewFotoText: {
    color: "#4f46e5",
    fontSize: 12,
    fontWeight: "600",
  },
  actions: {
    flexDirection: "column",
    gap: 6,
    marginLeft: 10,
  },
  actionButton: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
    minWidth: 65,
  },
  editButton: {
    backgroundColor: "#f1f5f9",
  },
  deleteButton: {
    backgroundColor: "#fee2e2",
  },
  actionText: {
    fontSize: 12,
    fontWeight: "600",
    textAlign: "center",
  },
  // Cores específicas para os textos dos botões de ação
  editButton: { backgroundColor: "#e2e8f0" },
  deleteButton: { backgroundColor: "#ffe4e6" },
  actionText: {
    color: "#334155",
    fontSize: 12,
    fontWeight: "600",
    textAlign: "center",
  },
  // Ajuste fino para o texto de apagar
  [`deleteButton`]: { backgroundColor: "#ffe4e6" },

  // Estilos da Janela Flutuante (Modal)
  modalContainer: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.7)", // Backdrop escuro elegante
    justifyContent: "center",
    alignItems: "center",
  },
  modalCard: {
    backgroundColor: "#ffffff",
    padding: 24,
    borderRadius: 20,
    width: "85%",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 10,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 16,
    color: "#0f172a",
  },
  fotoGrande: {
    width: 260,
    height: 260,
    borderRadius: 14,
    marginBottom: 20,
    backgroundColor: "#f1f5f9",
  },
  fecharBtn: {
    backgroundColor: "#64748b",
    paddingVertical: 12,
    paddingHorizontal: 32,
    borderRadius: 10,
  },
});
