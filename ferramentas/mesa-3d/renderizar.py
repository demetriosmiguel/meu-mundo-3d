"""Modela e renderiza as peças da mesa de impressão do palco da Vitrine.

Uso (na raiz do projeto):
    blender --background --python ferramentas/mesa-3d/renderizar.py -- <pasta de saída> [quadros] [tamanho] [peças]

`peças` é opcional: ids separados por vírgula, para renderizar só algumas (ex.: dragoes).

Para cada peça grava, em <saída>/<id>/, um giro completo em `quadros` ângulos:
    cor-NN.webp     peça em filamento branco, fundo transparente (a página aplica a cor)
    altura-NN.webp  altura de cada ponto da peça (0 = base, branco = topo), usada para
                    revelar a peça camada por camada

As peças são modelos simplificados, feitos a partir das fotos do catálogo.
"""
import math
import os
import sys

import bpy

argumentos = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
PASTA_DE_SAIDA = os.path.abspath(argumentos[0] if argumentos else "public/marca/mesa")
QUADROS = int(argumentos[1]) if len(argumentos) > 1 else 24
TAMANHO = int(argumentos[2]) if len(argumentos) > 2 else 400

ELEVACAO_DA_CAMERA = math.radians(20)
ESCALA_DA_CAMERA = 1.42  # largura visível, com a peça normalizada para altura 1
CAMADAS_VISIVEIS = 70    # linhas de camada no relevo do material
AMOSTRAS = 64


# ---------- utilidades de modelagem ----------

def limpar_cena():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def ativar(objeto):
    bpy.ops.object.select_all(action="DESELECT")
    objeto.select_set(True)
    bpy.context.view_layer.objects.active = objeto


def chanfrar(objeto, largura, segmentos=4):
    chanfro = objeto.modifiers.new("chanfro", "BEVEL")
    chanfro.width = largura
    chanfro.segments = segmentos
    chanfro.limit_method = "ANGLE"
    chanfro.angle_limit = math.radians(40)


def caixa(tamanho, posicao, chanfro=0.012, rotacao=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=posicao, rotation=rotacao)
    objeto = bpy.context.object
    objeto.scale = tamanho
    bpy.ops.object.transform_apply(scale=True)
    chanfrar(objeto, chanfro)
    return objeto


def cilindro(raio, altura, posicao, rotacao=(0, 0, 0), chanfro=0.01, vertices=96):
    bpy.ops.mesh.primitive_cylinder_add(radius=raio, depth=altura, location=posicao, rotation=rotacao, vertices=vertices)
    objeto = bpy.context.object
    if chanfro:
        chanfrar(objeto, chanfro)
    return objeto


def recortar(objeto, ferramenta):
    corte = objeto.modifiers.new("corte", "BOOLEAN")
    corte.operation = "DIFFERENCE"
    corte.object = ferramenta
    # o corte tem de vir antes do chanfro, para as bordas novas também serem arredondadas
    ativar(objeto)
    bpy.ops.object.modifier_move_to_index(modifier="corte", index=0)
    ferramenta.hide_render = True
    ferramenta.display_type = "WIRE"
    return objeto


def perfil_extrudado(pontos, profundidade, posicao=(0, 0, 0), chanfro=0.012, furos=()):
    """Polígono no plano XZ (frente da peça), com espessura em Y. `furos` são polígonos vazados."""
    curva = bpy.data.curves.new("perfil", "CURVE")
    curva.dimensions = "2D"
    curva.fill_mode = "BOTH"
    curva.extrude = profundidade / 2
    for contorno in (pontos, *furos):
        traco = curva.splines.new("POLY")
        traco.points.add(len(contorno) - 1)
        for ponto, (horizontal, vertical) in zip(traco.points, contorno):
            ponto.co = (horizontal, vertical, 0, 1)
        traco.use_cyclic_u = True
    objeto = bpy.data.objects.new("perfil", curva)
    bpy.context.collection.objects.link(objeto)
    objeto.rotation_euler = (math.radians(90), 0, 0)
    objeto.location = posicao
    ativar(objeto)
    bpy.ops.object.convert(target="MESH")
    objeto = bpy.context.object
    limpar = objeto.modifiers.new("soldar", "WELD")
    limpar.merge_threshold = 0.0005
    chanfrar(objeto, chanfro)
    return objeto


def arco(raio_de_fora, raio_de_dentro, altura_das_pernas, passos=48):
    """Contorno de um U invertido: duas pernas retas fechadas por meio círculo."""
    def meia_volta(raio, invertida):
        angulos = [math.pi * passo / passos for passo in range(passos + 1)]
        if invertida:
            angulos.reverse()
        return [(-raio * math.cos(angulo), altura_das_pernas + raio * math.sin(angulo)) for angulo in angulos]

    return (
        [(-raio_de_fora, 0)] + meia_volta(raio_de_fora, False) + [(raio_de_fora, 0)]
        + [(raio_de_dentro, 0)] + meia_volta(raio_de_dentro, True) + [(-raio_de_dentro, 0)]
    )


# ---------- as peças ----------

def esfera(raio, posicao, escala=(1, 1, 1), rotacao=(0, 0, 0)):
    # A rotação entra na criação: o transform_apply abaixo leva a origem para o centro da cena,
    # e girar depois dele giraria a parte em torno desse centro.
    bpy.ops.mesh.primitive_uv_sphere_add(radius=raio, location=posicao, rotation=rotacao, segments=40, ring_count=20)
    objeto = bpy.context.object
    objeto.scale = escala
    bpy.ops.object.transform_apply(scale=True)
    bpy.ops.object.shade_smooth()
    return objeto


def cone(raio, altura, posicao, rotacao=(0, 0, 0)):
    bpy.ops.mesh.primitive_cone_add(radius1=raio, radius2=raio * 0.12, depth=altura, location=posicao, rotation=rotacao, vertices=32)
    objeto = bpy.context.object
    bpy.ops.object.shade_smooth()
    return objeto


def argola(raio, espessura, posicao, rotacao):
    bpy.ops.mesh.primitive_torus_add(major_radius=raio, minor_radius=espessura, location=posicao, rotation=rotacao, major_segments=64, minor_segments=16)
    objeto = bpy.context.object
    bpy.ops.object.shade_smooth()
    return objeto


def pilula(meia_largura, base, topo, passos=40):
    """Contorno de pílula em pé: retângulo fechado por meio círculo em cima e embaixo."""
    pontos = []
    for passo in range(passos + 1):  # meio círculo de cima, da direita para a esquerda
        angulo = math.pi * passo / passos
        pontos.append((meia_largura * math.cos(angulo), topo - meia_largura + meia_largura * math.sin(angulo)))
    for passo in range(passos + 1):  # meio círculo de baixo, da esquerda para a direita
        angulo = math.pi + math.pi * passo / passos
        pontos.append((meia_largura * math.cos(angulo), base + meia_largura + meia_largura * math.sin(angulo)))
    return pontos


def suporte_de_toalha():
    """Pílula em pé com frisos na frente e uma fenda onde a bolinha trava a toalha (foto c1)."""
    meia_largura = 0.215
    profundidade = 0.21
    frente = -profundidade / 2
    fenda = pilula(0.068, 0.2, 0.8)
    partes = [
        perfil_extrudado(pilula(meia_largura, 0, 1), profundidade, furos=[fenda], chanfro=0.02),
        # fundo da fenda, encostado na parede
        perfil_extrudado(pilula(meia_largura - 0.02, 0.02, 0.98), 0.02, posicao=(0, profundidade / 2 - 0.012, 0), chanfro=0.002),
    ]
    # frisos: anéis em pílula, um dentro do outro, saltados na face da frente
    largura_do_friso = 0.013
    passo_dos_frisos = 0.021
    for friso in range(6):
        recuo = 0.012 + friso * passo_dos_frisos
        de_fora = pilula(meia_largura - recuo, recuo, 1 - recuo)
        de_dentro = pilula(meia_largura - recuo - largura_do_friso, recuo + largura_do_friso, 1 - recuo - largura_do_friso)
        partes.append(perfil_extrudado(de_fora, 0.03, posicao=(0, frente, 0), furos=[de_dentro], chanfro=0.005))
    partes.append(esfera(0.066, (0, -0.005, 0.6)))
    return partes


suporte_de_toalha.so_juntar = True


def suporte_gamer():
    """Base larga, coluna grossa, dois berços em bloco para os controles (um perto da base, outro
    no alto) e o gancho curvo do headset saindo para o lado (foto c5)."""
    inclinado = (math.radians(-22), 0, 0)
    partes = [
        # base: placa retangular que avança para a frente
        caixa((0.5, 0.6, 0.05), (0.04, -0.03, 0.025), chanfro=0.018),
        # coluna grossa, encostada no fundo da base
        caixa((0.23, 0.17, 0.9), (0.04, 0.16, 0.47), chanfro=0.026),
    ]
    for altura in (0.24, 0.62):
        # berço: bloco inclinado para trás, com batente alto na frente e um degrau atrás
        partes.append(caixa((0.25, 0.2, 0.09), (0.04, 0.0, altura), rotacao=inclinado, chanfro=0.02))
        partes.append(caixa((0.25, 0.045, 0.12), (0.04, -0.1, altura + 0.075), rotacao=inclinado, chanfro=0.016))
        partes.append(caixa((0.15, 0.12, 0.12), (0.04, 0.05, altura - 0.07), rotacao=(math.radians(-45), 0, 0), chanfro=0.016))
    # gancho do headset: braço em arco que sai do alto da coluna para o lado e sobe na ponta
    passos = 28
    raio = 0.3
    espessura = 0.075
    centro_do_arco = (-0.07, 0.62)
    fora = []
    dentro = []
    for passo in range(passos + 1):
        angulo = math.radians(88) + math.radians(84) * passo / passos
        fora.append((centro_do_arco[0] + raio * math.cos(angulo), centro_do_arco[1] + raio * math.sin(angulo)))
        dentro.append((centro_do_arco[0] + (raio - espessura) * math.cos(angulo), centro_do_arco[1] + (raio - espessura) * math.sin(angulo)))
    partes.append(perfil_extrudado(fora + dentro[::-1], 0.13, posicao=(0, 0.16, 0), chanfro=0.02))
    # batente na ponta do gancho, para o headset não escorregar
    partes.append(caixa((0.06, 0.13, 0.13), (-0.355, 0.16, 0.69), chanfro=0.02))
    return partes


def suporte_alexa():
    """Copo redondo que abraça a Echo Dot, com a haste larga que sobe até a tomada (foto c9)."""
    deitado = (math.radians(90), 0, 0)
    raio = 0.29
    parede = 0.03
    centro = (0, raio)
    # Aro do copo desenhado como um C (sem recorte booleano, que apagava a peça): a abertura
    # no alto, à direita, é o rasgo por onde sai o fio.
    passos = 96
    inicio = math.radians(62)
    volta = math.radians(338)
    fora = []
    dentro = []
    for passo in range(passos + 1):
        angulo = inicio + volta * passo / passos
        fora.append((centro[0] + raio * math.cos(angulo), centro[1] + raio * math.sin(angulo)))
        dentro.append((centro[0] + (raio - parede) * math.cos(angulo), centro[1] + (raio - parede) * math.sin(angulo)))
    partes = [
        perfil_extrudado(fora + dentro[::-1], 0.2, chanfro=0.008),
        # fundo do copo
        cilindro(raio, parede, (0, 0.085, raio), rotacao=deitado, chanfro=0.008),
        caixa((0.27, 0.05, 0.34), (0, 0.075, 0.66), chanfro=0.014),
        caixa((0.31, 0.13, 0.22), (0, 0.035, 0.89), chanfro=0.03),
    ]
    # frisos horizontais da haste
    for friso in range(5):
        partes.append(caixa((0.25, 0.012, 0.022), (0, 0.047, 0.56 + friso * 0.045), chanfro=0.004))
    return partes


suporte_alexa.so_juntar = True  # peças finas encostadas: a união booleana falha, juntar basta


def curva_suave(inicio, controle, fim, passos=8):
    """Pontos de uma curva de Bézier quadrática, sem repetir o ponto final."""
    pontos = []
    for passo in range(passos):
        avanco = passo / passos
        pontos.append(tuple(
            (1 - avanco) ** 2 * inicio[eixo] + 2 * (1 - avanco) * avanco * controle[eixo] + avanco ** 2 * fim[eixo]
            for eixo in range(2)))
    return pontos


def nervura(inicio, fim, espessura, profundidade):
    """Filete arredondado entre dois pontos do plano XZ (osso da asa, raio da barbatana)."""
    comprimento = math.hypot(fim[0] - inicio[0], fim[1] - inicio[1])
    return esfera(1, ((inicio[0] + fim[0]) / 2, profundidade, (inicio[1] + fim[1]) / 2),
                  escala=(comprimento / 2, espessura, espessura),
                  rotacao=(0, -math.atan2(fim[1] - inicio[1], fim[0] - inicio[0]), 0))


def dragao(centro, lado):
    """Um dragão articulado pendurado pela argola (foto c11): cabeça larga com orelhas
    arredondadas e olhos grandes, asas de morcego abertas, braços e pés curtos, cauda comprida
    em gomos e barbatana de dois lóbulos na ponta.

    `lado` (1 ou -1) espelha a ondulação da cauda, para os dois do kit não ficarem iguais.
    """
    em_pe = (math.radians(90), 0, 0)
    partes = []

    def ondulacao(altura):
        return centro + lado * 0.03 * math.sin((0.45 - altura) * 11) if altura < 0.45 else centro

    # cabeça larga e achatada, com o focinho curto
    partes.append(esfera(0.135, (centro, 0, 0.7), escala=(1.2, 0.95, 0.85)))
    partes.append(esfera(0.07, (centro, -0.085, 0.655), escala=(1.3, 0.8, 0.55)))
    for face in (-1, 1):
        # olho grande com a pupila em relevo
        partes.append(esfera(0.045, (centro + face * 0.064, -0.108, 0.712), escala=(1, 0.45, 1.1)))
        partes.append(esfera(0.022, (centro + face * 0.06, -0.124, 0.714), escala=(0.8, 0.5, 1.2)))
        # orelha alta e arredondada, e as duas menores na lateral da cabeça
        for raio, afastamento, altura, inclinacao, alongamento in (
                (0.052, 0.088, 0.855, 16, 1.55), (0.03, 0.152, 0.765, 52, 1.4), (0.024, 0.16, 0.695, 84, 1.3)):
            partes.append(esfera(raio, (centro + face * afastamento, 0.025, altura), escala=(0.62, 0.42, alongamento),
                                 rotacao=(0, math.radians(face * inclinacao), 0)))

    # tronco, braços e pés
    partes.append(esfera(0.085, (centro, 0, 0.53), escala=(1, 0.9, 1.1)))
    for membro in (-1, 1):
        partes.append(esfera(0.03, (centro + membro * 0.07, -0.06, 0.56), escala=(1.4, 0.9, 0.8)))
        partes.append(esfera(0.04, (centro + membro * 0.075, -0.05, 0.455), escala=(1.1, 1.3, 0.8)))

    # asas de morcego abertas: borda de baixo em três arcos, osso em cima e nervuras até as pontas
    ombro, cotovelo, punho, ponta = (0.04, 0.6), (0.12, 0.665), (0.2, 0.67), (0.265, 0.625)
    garras = [(0.235, 0.5), (0.165, 0.455), (0.095, 0.47)]
    contorno = [ombro, cotovelo, punho]
    contorno += curva_suave(ponta, (0.21, 0.585), garras[0])
    contorno += curva_suave(garras[0], (0.185, 0.53), garras[1])
    contorno += curva_suave(garras[1], (0.125, 0.52), garras[2])
    contorno += curva_suave(garras[2], (0.07, 0.53), (0.04, 0.52))
    contorno.append((0.04, 0.52))
    for asa in (-1, 1):
        def na_asa(ponto):
            return (centro + asa * ponto[0], ponto[1])
        partes.append(perfil_extrudado([na_asa(ponto) for ponto in contorno], 0.02, posicao=(0, 0.04, 0), chanfro=0.004))
        for inicio, fim in ((ombro, cotovelo), (cotovelo, punho), (punho, ponta)):
            partes.append(nervura(na_asa(inicio), na_asa(fim), 0.012, 0.03))
        for garra in garras:
            partes.append(nervura(na_asa(punho if garra is garras[0] else cotovelo), na_asa(garra), 0.007, 0.03))

    # cauda em gomos separados, afinando até a barbatana
    gomos = 9
    for gomo in range(gomos):
        fracao = gomo / (gomos - 1)
        altura = 0.43 - fracao * 0.27
        largura = 0.088 - fracao * 0.05
        partes.append(caixa((largura, largura * 0.8, 0.027), (ondulacao(altura), 0, altura), chanfro=0.01))

    # barbatana da ponta: dois lóbulos, com raios em relevo
    raiz = ondulacao(0.16)
    meio_contorno = [(0.0, 0.155), (0.035, 0.13), (0.085, 0.075), (0.125, 0.0), (0.075, 0.02), (0.04, 0.01), (0.0, 0.045)]
    espelhado = [(-horizontal, vertical) for horizontal, vertical in meio_contorno[-2:0:-1]]
    partes.append(perfil_extrudado([(raiz + horizontal, vertical) for horizontal, vertical in meio_contorno + espelhado], 0.02, chanfro=0.004))
    for lobulo in (-1, 1):
        for alvo in ((0.108, 0.012), (0.06, 0.022)):
            partes.append(nervura((raiz, 0.14), (raiz + lobulo * alvo[0], alvo[1]), 0.006, -0.01))

    # corrente e argola do chaveiro
    for elo in range(3):
        partes.append(argola(0.02, 0.006, (centro, 0, 0.83 + elo * 0.032), em_pe if elo % 2 else (0, math.radians(90), 0)))
    partes.append(argola(0.045, 0.007, (centro, 0, 0.948), (math.radians(90), 0, math.radians(20))))
    return partes


def kit_de_dragoes():
    """Os dois chaveiros do kit, lado a lado."""
    return dragao(-0.27, 1) + dragao(0.27, -1)


kit_de_dragoes.so_juntar = True  # dezenas de partes soltas: unir uma a uma seria lento e não muda o render

PECAS = {
    "toalha": suporte_de_toalha,
    "gamer": suporte_gamer,
    "alexa": suporte_alexa,
    "dragoes": kit_de_dragoes,
}
SO_ESTAS = argumentos[3].split(",") if len(argumentos) > 3 else list(PECAS)


def juntar_e_normalizar(partes, so_juntar=False):
    """Vira um objeto só, com a base no chão, centrado e com altura 1."""
    ferramentas = [objeto for objeto in bpy.context.scene.objects if objeto.hide_render]
    for parte in partes:
        ativar(parte)
        bpy.ops.object.convert(target="MESH")  # aplica os modificadores
    for ferramenta in ferramentas:
        bpy.data.objects.remove(ferramenta)
    # União de verdade (não só juntar): partes sobrepostas deixariam faces internas piscando.
    peca = partes[0]
    ativar(peca)
    if so_juntar:
        for parte in partes:
            parte.select_set(True)
        bpy.ops.object.join()
    for parte in ([] if so_juntar else partes[1:]):
        uniao = peca.modifiers.new("uniao", "BOOLEAN")
        uniao.operation = "UNION"
        uniao.object = parte
        bpy.ops.object.modifier_apply(modifier=uniao.name)
        bpy.data.objects.remove(parte)
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    cantos = [vertice.co for vertice in peca.data.vertices]
    minimo = [min(canto[eixo] for canto in cantos) for eixo in range(3)]
    maximo = [max(canto[eixo] for canto in cantos) for eixo in range(3)]
    escala = 1 / (maximo[2] - minimo[2])
    for vertice in peca.data.vertices:
        vertice.co.x = (vertice.co.x - (minimo[0] + maximo[0]) / 2) * escala
        vertice.co.y = (vertice.co.y - (minimo[1] + maximo[1]) / 2) * escala
        vertice.co.z = (vertice.co.z - minimo[2]) * escala
    bpy.ops.object.shade_auto_smooth(angle=math.radians(35))
    return peca


# ---------- materiais, luz e câmera ----------

def material_de_filamento():
    """PLA branco fosco, com as linhas de camada em relevo."""
    material = bpy.data.materials.new("filamento")
    material.use_nodes = True
    nos = material.node_tree.nodes
    ligar = material.node_tree.links.new
    principal = nos["Principled BSDF"]
    principal.inputs["Base Color"].default_value = (0.85, 0.85, 0.85, 1)
    principal.inputs["Roughness"].default_value = 0.42
    posicao = nos.new("ShaderNodeNewGeometry")
    separar = nos.new("ShaderNodeSeparateXYZ")
    onda = nos.new("ShaderNodeMath")
    onda.operation = "SINE"
    frequencia = nos.new("ShaderNodeMath")
    frequencia.operation = "MULTIPLY"
    frequencia.inputs[1].default_value = CAMADAS_VISIVEIS * 2 * math.pi
    relevo = nos.new("ShaderNodeBump")
    relevo.inputs["Strength"].default_value = 0.32
    relevo.inputs["Distance"].default_value = 0.004
    ligar(posicao.outputs["Position"], separar.inputs[0])
    ligar(separar.outputs["Z"], frequencia.inputs[0])
    ligar(frequencia.outputs[0], onda.inputs[0])
    ligar(onda.outputs[0], relevo.inputs["Height"])
    ligar(relevo.outputs["Normal"], principal.inputs["Normal"])
    return material


def material_de_altura():
    """Cada ponto emite a própria altura (0 a 1): vira o mapa de camadas."""
    material = bpy.data.materials.new("altura")
    material.use_nodes = True
    nos = material.node_tree.nodes
    ligar = material.node_tree.links.new
    nos.clear()
    posicao = nos.new("ShaderNodeNewGeometry")
    separar = nos.new("ShaderNodeSeparateXYZ")
    emissao = nos.new("ShaderNodeEmission")
    saida = nos.new("ShaderNodeOutputMaterial")
    ligar(posicao.outputs["Position"], separar.inputs[0])
    ligar(separar.outputs["Z"], emissao.inputs["Color"])
    ligar(emissao.outputs[0], saida.inputs["Surface"])
    return material


def luz(nome, posicao, energia, tamanho):
    dados = bpy.data.lights.new(nome, "AREA")
    dados.energy = energia
    dados.size = tamanho
    objeto = bpy.data.objects.new(nome, dados)
    bpy.context.collection.objects.link(objeto)
    objeto.location = posicao
    direcao = objeto.location.copy()
    direcao.z -= 0.5
    objeto.rotation_euler = (-direcao).to_track_quat("-Z", "Y").to_euler()
    return objeto


def montar_estudio():
    cena = bpy.context.scene
    cena.render.engine = "CYCLES"
    cena.cycles.samples = AMOSTRAS
    cena.cycles.use_denoising = True
    cena.render.film_transparent = True
    cena.render.resolution_x = TAMANHO
    cena.render.resolution_y = TAMANHO
    cena.render.resolution_percentage = 100
    cena.render.image_settings.file_format = "WEBP"
    cena.render.image_settings.color_mode = "RGBA"

    mundo = bpy.data.worlds.new("estudio")
    mundo.use_nodes = True
    mundo.node_tree.nodes["Background"].inputs["Color"].default_value = (0.75, 0.8, 1, 1)
    mundo.node_tree.nodes["Background"].inputs["Strength"].default_value = 0.25
    cena.world = mundo

    luz("principal", (-1.6, -1.9, 2.3), 44, 1.6)
    luz("preenchimento", (2.2, -1.2, 1.0), 7, 2.5)
    luz("contorno", (1.2, 2.2, 1.9), 26, 1.2)

    camera = bpy.data.objects.new("camera", bpy.data.cameras.new("camera"))
    bpy.context.collection.objects.link(camera)
    camera.data.type = "ORTHO"
    camera.data.ortho_scale = ESCALA_DA_CAMERA
    distancia = 4
    camera.location = (0, -distancia * math.cos(ELEVACAO_DA_CAMERA), 0.5 + distancia * math.sin(ELEVACAO_DA_CAMERA))
    camera.rotation_euler = (math.radians(90) - ELEVACAO_DA_CAMERA, 0, 0)
    cena.camera = camera


def renderizar(caminho, visao, qualidade):
    cena = bpy.context.scene
    cena.view_settings.view_transform = visao
    cena.render.image_settings.quality = qualidade
    cena.render.filepath = caminho
    bpy.ops.render.render(write_still=True)


def main():
    for identificador, modelar in PECAS.items():
        if identificador not in SO_ESTAS:
            continue
        limpar_cena()
        montar_estudio()
        peca = juntar_e_normalizar(modelar(), getattr(modelar, "so_juntar", False))
        filamento = material_de_filamento()
        altura = material_de_altura()
        peca.data.materials.clear()
        peca.data.materials.append(filamento)
        pasta = os.path.join(PASTA_DE_SAIDA, identificador)
        os.makedirs(pasta, exist_ok=True)
        cena = bpy.context.scene
        camada = bpy.context.view_layer
        for quadro in range(QUADROS):
            # A altura é lida em coordenadas do mundo; girar em Z não muda a altura.
            peca.rotation_euler = (0, 0, 2 * math.pi * quadro / QUADROS)
            camada.material_override = None
            cena.cycles.samples = AMOSTRAS
            cena.cycles.use_denoising = True
            renderizar(os.path.join(pasta, f"cor-{quadro:02d}.webp"), "Standard", 86)
            camada.material_override = altura
            cena.cycles.samples = 4
            cena.cycles.use_denoising = False
            renderizar(os.path.join(pasta, f"altura-{quadro:02d}.webp"), "Raw", 94)
        print(f"[mesa-3d] {identificador}: {QUADROS} quadros em {pasta}")


main()
