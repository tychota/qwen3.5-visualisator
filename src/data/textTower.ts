export type StepKind = "baseline" | "edit" | "polish" | "system" | "dropped";

export type StepGroup = "embed" | "decoder" | "head";

/* Decoder-only sub-lane. Drives the diverge-converge layout inside the
 * decoder block: pre-norm flows in, the mixer choice diverges into
 * linear vs full attention, dispatch reconverges, then the MoE branch
 * runs single-column, with cross-cutting polish at the end. */
export type DecoderLane =
  | "pre"
  | "linear"
  | "full"
  | "dispatch"
  | "ffn"
  | "polish";

export type GlyphId =
  | "mha"
  | "rope"
  | "rmspre"
  | "swiglu"
  | "gqa"
  | "qkn"
  | "moe"
  | "shared"
  | "deltanet"
  | "hybrid"
  | "polish"
  | "gatedout"
  | "zrms"
  | "mrope"
  | "embed"
  | "vision"
  | "finalnorm"
  | "lmhead"
  | "mtp"
  | "sampling";

export type PaperRef = { title: string; url?: string };

/* Whether this step is actually wired in the shipped Qwen3.5 forward pass.
 *   in-model    — present and active (default; omit the field)
 *   baseline-ref — documented for lineage, but replaced/superseded in Qwen3.5
 *                  (e.g. dense SwiGLU FFN, replaced by MoE). Stamped as such. */
export type StepPresence = "in-model" | "baseline-ref";

/* Visual weight tier · drives whether the block renders as a full
 * exploded stage (balloon + glyph + sizing dim-line + caption) or as a
 * slim ID row. The critique flagged that 19 equally-chromed blocks
 * read as a catalogue; tiering gives load-bearing concepts (attention,
 * MoE router, RoPE) visual priority over plumbing (norms, residuals,
 * sampling). Default = primary; mark only the plumbing ones. */
export type Tier = "primary" | "plumbing";

export type ArchStep = {
  id: string;
  year: string;
  code: string;
  title: string;
  summary: string;
  dim: string;
  inherits: string[];
  kind: StepKind;
  group: StepGroup;
  lane?: DecoderLane;
  presence?: StepPresence;
  tier?: Tier;
  /* compact quantitative annotation rendered next to the schematic dim line. */
  sizing?: { detail?: string; share?: string };
  glyph: GlyphId;
  detail: {
    purpose?: string;
    mechanism?: string;
    innovation?: string;
    prior?: string;
    formula?: string;
    jax?: string; // tagged string, parsed by CodeHL
    impl?: { class: string; anchor?: string };
    papers: PaperRef[];
    paragraphs?: string[]; // optional extra prose
    note?: string;
  };
};

/* Canonical HF source root — append #L<n> if we ever trace to a line. */
const HF =
  "https://github.com/huggingface/transformers/blob/main/src/transformers/models/qwen3_5_moe/modeling_qwen3_5_moe.py";

/* Back-compat alias used in other files. */
export type TextTowerStep = ArchStep;

export const ARCH_STEPS: ArchStep[] = [
  /* ═════ GROUP · EMBED ══════════════════════════════════════════ */
  {
    id: "E1",
    year: "2017 · 2024",
    code: "EMBED",
    title: "Token embedding",
    summary:
      "Integer token ids look up d_model-vectors from a learned table. Vocab ≈ 151 k.",
    dim: "vocab → d_model",
    inherits: [],
    kind: "system",
    group: "embed",
    glyph: "embed",
    sizing: {
      detail: "vocab 151 936 · d_model 4 096",
      share: "≈ 622 M params · ≈ 0.3 % of total",
    },
    detail: {
      purpose:
        "Turn discrete token ids into continuous vectors the transformer can actually compute on.",
      mechanism:
        "A single `nn.Embedding(vocab_size, hidden_size)`. Index with `input_ids` to get `(batch, seq_len, d_model)`. The same matrix is tied to `lm_head` at the top of the stack, so embeddings live on a shared surface with output logits.",
      innovation:
        "Weight tying between embed and unembed is a small memory win (saves `vocab · d_model` parameters) and a light regulariser — the two matrices see the same gradient from opposite ends.",
      prior:
        "Pre-2017 models used one-hot + projection, which is algebraically equivalent but wastes memory. Learned embedding tables are standard since word2vec (2013) / NNLM.",
      formula:
        "inputs_embeds = W_E[input_ids]   # shape (B, T, d_model)\nlm_head.weight = W_Eᵀ             # weight-tied in Qwen3.5",
      jax:
        "{kw}def{/kw} {fn}embed{/fn}({q}input_ids{/q}, {num}W_E{/num}):\n    {cmt}# W_E shape: (vocab, d_model){/cmt}\n    {kw}return{/kw} {num}W_E{/num}[{q}input_ids{/q}]",
      impl: {
        class: "Qwen3_5MoeTextModel.embed_tokens",
        anchor: HF,
      },
      papers: [
        {
          title: "Vaswani et al. · Attention Is All You Need",
          url: "https://arxiv.org/abs/1706.03762",
        },
      ],
    },
  },
  {
    id: "E2",
    year: "2023 · 2024 · 2025",
    code: "VIS",
    title: "Vision fusion",
    summary:
      "Patch-embed images and video via Conv3d, rotary-position-encode, pack variable-length, merge 2×2 spatially, scatter into placeholder tokens in the text stream.",
    dim: "patch → d_model",
    inherits: ["E1"],
    kind: "system",
    group: "embed",
    glyph: "vision",
    sizing: {
      detail: "patch 14×14 · merge 2×2 · → d_model",
      share: "≈ 0.6 B vision encoder · separate from text params",
    },
    detail: {
      purpose:
        "Feed images and video into the same transformer without a separate cross-attention path.",
      mechanism:
        "A `Conv3d` with `kernel = (t_patch, h_patch, w_patch)` turns pixel cubes into tokens. Patches then get learned 2D position embeddings (bilinearly interpolated to the actual grid) and 2D rotary positions. Variable-length packs with `cu_seqlens` keep FlashAttention efficient. A `PixelShuffle`-style merger collapses 2×2 neighbouring tokens into one before handing to the LLM. Each image/video placeholder in the text is overwritten via `masked_scatter`.",
      innovation:
        "Qwen3.5 separates video frames with explicit timestamp tokens — absolute time is first-class rather than inferred from position indices. Interleaved M-RoPE (THW·THW· …) keeps neighbouring frequency dims close.",
      prior:
        "Qwen2-VL used chunked M-RoPE (TTT·HHH·WWW). Pre-ViT visual models used CNN features + cross-attention. LLaVA (2023) popularised masked-scatter placeholder fusion.",
      formula:
        "patch  = Conv3d(kernel=(t_p, h_p, w_p))(video)\npos    = bilerp(learned_2d_grid, real_grid) + rope_2d\nmerged = pixel_shuffle(tokens, merge=2×2)\ntext_embeds.masked_scatter(image_mask, merged)",
      jax:
        "{kw}def{/kw} {fn}vision_fuse{/fn}({q}text_embeds{/q}, {k}pixel_cubes{/k}, {v}mask{/v}):\n    {cmt}# Conv3d patch + pixel-shuffle merge{/cmt}\n    vis = {fn}patch_embed{/fn}({k}pixel_cubes{/k})\n    vis = {fn}spatial_merge{/fn}(vis, {num}2{/num})\n    {kw}return{/kw} {q}text_embeds{/q}.at[{v}mask{/v}].set(vis)",
      impl: {
        class: "Qwen3_5MoeVisionModel · Qwen3_5MoeVisionPatchMerger",
        anchor: HF,
      },
      papers: [
        {
          title: "Dosovitskiy et al. · An Image is Worth 16×16 Words",
          url: "https://arxiv.org/abs/2010.11929",
        },
        {
          title: "NaViT · Patch n' Pack",
          url: "https://arxiv.org/abs/2307.06304",
        },
        {
          title: "Qwen2-VL · Enhanced Perception",
          url: "https://arxiv.org/abs/2409.12191",
        },
      ],
      note:
        "Vision is summarised here as a single fusion stage. A dedicated vision sheet can expand each of these into its own part.",
    },
  },

  /* ═════ GROUP · DECODER BLOCK ═════════════════════════════════ */
  {
    id: "01",
    year: "2017",
    code: "MHA",
    title: "Multi-head attention",
    summary:
      "Per-head Wq, Wk, Wv. Content-addressed: softmax(QKᵀ/√d)·V across h parallel heads.",
    dim: "O(n²) · h heads",
    inherits: ["E1"],
    kind: "baseline",
    group: "decoder",
    lane: "full",
    glyph: "mha",
    sizing: {
      detail: "h = 32 · d_head = 128 · d_model = 4 096",
      share: "Wq+Wk+Wv+Wo ≈ 67 M / full layer",
    },
    detail: {
      purpose:
        "Let a token pull information from any other token based on content similarity — the fundamental primitive of every transformer since 2017.",
      mechanism:
        "Per head, project `x` into query, key and value. Score every `(q_i, k_j)` pair with a dot product, scale by `1/√d`, softmax to get attention weights, then mix values by those weights. Heads run in parallel; their outputs concat and project through `W_o`.",
      innovation:
        "Replaces recurrence entirely. Parallelisable across sequence length (train-time), content-addressed (no hand-designed alignment), and the per-head decomposition is what lets different heads specialise on different relations.",
      prior:
        "RNNs / LSTMs (Hochreiter 1997, Cho 2014) processed tokens sequentially; ConvS2S (Gehring 2017) paralellised via depthwise convs but lost long-range content addressing.",
      formula:
        "Attention(Q, K, V) = softmax(Q Kᵀ / √d) · V\n                     per head, × h heads",
      jax:
        "{kw}def{/kw} {fn}mha{/fn}({q}q{/q}, {k}k{/k}, {v}v{/v}):\n    {cmt}# q, k, v : (B, h, T, d_head){/cmt}\n    scores = {q}q{/q} @ {k}k{/k}.mT / jnp.{fn}sqrt{/fn}(d_head)\n    w = jax.nn.{fn}softmax{/fn}(scores, axis=-{num}1{/num})\n    {kw}return{/kw} w @ {v}v{/v}",
      impl: { class: "Qwen3_5MoeAttention", anchor: HF },
      papers: [
        {
          title: "Vaswani et al. · Attention Is All You Need",
          url: "https://arxiv.org/abs/1706.03762",
        },
      ],
    },
  },
  {
    id: "02",
    year: "2021",
    code: "RoPE",
    title: "Rotary position embeddings",
    summary:
      "Rotate Q and K in 2D subspaces by angles that grow with token index. ⟨R_m q, R_n k⟩ depends only on m − n.",
    dim: "relative · multiplicative",
    inherits: ["01"],
    kind: "edit",
    group: "decoder",
    lane: "full",
    glyph: "rope",
    sizing: { detail: "0 trainable params · pure rotation" },
    detail: {
      purpose:
        "Give attention relative-position awareness without adding an additive positional vector that would collide with content signal.",
      mechanism:
        "Split each head's `d_head` into pairs. For token at position `m`, rotate each pair by angle `m · ω_i` where `ω_i` decays with dimension. The algebraic identity `⟨R_m q, R_n k⟩ = ⟨q, R_{m−n} k⟩` makes the attention score depend on `(m − n)`, not `m` and `n` separately.",
      innovation:
        "Position is injected multiplicatively. Generalises cleanly to 2D (images) and 3D (video) by splitting `d_head` across spatial dimensions — the basis for M-RoPE.",
      prior:
        "Learned absolute positions (BERT, GPT-2) broke on longer sequences. Sinusoidal positions (original Transformer) were fixed but still additive. Relative bias tables (T5) worked but lived outside the Q-K dot product.",
      formula: "⟨ R_m q ,  R_n k ⟩  =  f(q, k, m − n)",
      jax:
        "{kw}def{/kw} {fn}rope{/fn}({q}q{/q}, {k}k{/k}, positions):\n    cos, sin = {fn}inv_freq{/fn}(positions)\n    {q}q{/q} = {q}q{/q} * cos + {fn}rotate_half{/fn}({q}q{/q}) * sin\n    {k}k{/k} = {k}k{/k} * cos + {fn}rotate_half{/fn}({k}k{/k}) * sin\n    {kw}return{/kw} {q}q{/q}, {k}k{/k}",
      impl: { class: "Qwen3_5MoeTextRotaryEmbedding", anchor: HF },
      papers: [
        {
          title: "Su et al. · RoFormer",
          url: "https://arxiv.org/abs/2104.09864",
        },
      ],
    },
  },
  {
    id: "03",
    tier: "plumbing",
    year: "2019 · 2020",
    code: "RMS",
    title: "RMSNorm · pre-norm",
    summary:
      "Drop mean-centring and bias. Normalise the input to each sub-block so the residual stream is not squashed layer by layer.",
    dim: "γ · √mean(x²)",
    inherits: ["01"],
    kind: "edit",
    group: "decoder",
    lane: "pre",
    glyph: "rmspre",
    sizing: {
      detail: "γ : d_model = 4 096 · 2 norms / block",
      share: "≈ 0.4 M total · ≈ 0 % of model",
    },
    detail: {
      purpose:
        "Train very deep transformers (40–80 layers) stably, without residual-shortcut hacks or warmup tricks.",
      mechanism:
        "`RMSNorm` rescales by the root-mean-square alone — no `μ` subtraction, no `β` bias. Pre-norm applies the norm to the input of each sub-block (attention / MLP), not the output; the residual stream itself is never normalised.",
      innovation:
        "Cheaper than LayerNorm (no mean op). Pre-norm placement keeps the identity path clean — gradients flow without passing through a norm, which is why deep stacks train at all.",
      prior:
        "LayerNorm (Ba 2016) was the de-facto post-norm used by the original Transformer. BatchNorm (Ioffe 2015) didn't transfer well to sequences.",
      formula:
        "LayerNorm:  (x − μ) / σ · γ + β\nRMSNorm:    x / √(mean(x²) + ε) · γ\n\npost-norm:  x → block → norm → +\npre-norm:   x → norm → block → +",
      jax:
        "{kw}def{/kw} {fn}rms_norm{/fn}(x, gamma, eps={num}1e-6{/num}):\n    rms = jnp.{fn}sqrt{/fn}((x ** {num}2{/num}).mean(-{num}1{/num}, keepdims={kw}True{/kw}) + eps)\n    {kw}return{/kw} gamma * x / rms",
      impl: { class: "Qwen3_5MoeRMSNorm", anchor: HF },
      papers: [
        {
          title: "Zhang & Sennrich · Root Mean Square Layer Normalization",
          url: "https://arxiv.org/abs/1910.07467",
        },
        {
          title:
            "Xiong et al. · On Layer Normalization in the Transformer Architecture",
          url: "https://arxiv.org/abs/2002.04745",
        },
      ],
    },
  },
  {
    id: "04",
    year: "2020",
    code: "SWI",
    title: "SwiGLU feed-forward",
    summary:
      "Gated FFN: W_down · (SiLU(W_gate x) ⊙ W_up x). One path modulates the other elementwise.",
    dim: "d_ff = 4 · d_model",
    inherits: ["01"],
    kind: "edit",
    group: "decoder",
    lane: "ffn",
    presence: "baseline-ref",
    glyph: "swiglu",
    sizing: {
      detail: "d_ff ≈ 12 288 · gate + up + down",
      share: "reference only — MoE (step 07) is what ships",
    },
    detail: {
      purpose:
        "Give the MLP a way to *shut off* dimensions per token instead of only thresholding them — stronger non-linear expressivity.",
      mechanism:
        "Three projections instead of two. `gate = SiLU(W_gate · x)` produces a per-dim scaling; `up = W_up · x` is the value path; the output is `W_down · (gate ⊙ up)`. Hidden size `d_ff` is typically `4 · d_model` but can be tuned.",
      innovation:
        "The gated-linear-unit family (Shazeer 2020) tested dozens of combinations; SwiGLU won by a small but consistent margin. Qwen1–3, Llama 2–3, PaLM, Gemini, DeepSeek all ship it.",
      prior:
        "Vanilla FFN `W_2 · ReLU(W_1 x)` (Vaswani 2017). GLU / GeGLU / ReGLU (Dauphin 2017, Shazeer 2020) were earlier gated variants; SiLU (aka Swish) activation edged them.",
      formula:
        "vanilla FFN:  W_2 · ReLU(W_1 · x)\nSwiGLU:       W_down · (SiLU(W_gate · x) ⊙ (W_up · x))",
      jax:
        "{kw}def{/kw} {fn}swiglu{/fn}(x, {num}W_gate{/num}, {num}W_up{/num}, {num}W_down{/num}):\n    gate = jax.nn.{fn}silu{/fn}(x @ {num}W_gate{/num})\n    up   = x @ {num}W_up{/num}\n    {kw}return{/kw} (gate * up) @ {num}W_down{/num}",
      impl: { class: "Qwen3_5MoeMLP", anchor: HF },
      papers: [
        {
          title: "Shazeer · GLU Variants Improve Transformer",
          url: "https://arxiv.org/abs/2002.05202",
        },
      ],
    },
  },
  {
    id: "05",
    year: "2023",
    code: "GQA",
    title: "Grouped-query attention",
    summary:
      "Share one KV head per group of Q heads. KV cache shrinks by the group ratio with near-zero quality loss.",
    dim: "h_Q = 32 · h_KV = 8",
    inherits: ["01"],
    kind: "edit",
    group: "decoder",
    lane: "full",
    glyph: "gqa",
    sizing: {
      detail: "h_Q = 32 · h_KV = 8 · group ratio = 4×",
      share: "KV cache shrinks 4× vs MHA",
    },
    detail: {
      purpose:
        "Serve long contexts without the KV cache blowing out GPU memory.",
      mechanism:
        "Q stays at `h` heads but K and V reduce to `h_kv` heads where `h` is a multiple of `h_kv`. At attention time, K and V are repeat-interleaved up to match Q (`repeat_kv`). Group size `= h / h_kv` is the compression ratio.",
      innovation:
        "A smooth knob between full MHA (`h_kv = h`) and extreme MQA (`h_kv = 1`). A group size of 4–8 recovers ~all MHA quality while shrinking the cache by that factor — the dominant pattern at > 7B.",
      prior:
        "Multi-query attention (Shazeer 2019) went all the way to `h_kv = 1` and lost some quality. GQA (2023) interpolated.",
      formula:
        "MHA:  h_Q = h_KV = 32\nGQA:  h_Q = 32, h_KV = 8     (groups of 4)\nMQA:  h_Q = 32, h_KV = 1     (extreme end of GQA)",
      jax:
        "{kw}def{/kw} {fn}gqa{/fn}({q}q{/q}, {k}k{/k}, {v}v{/v}, groups={num}4{/num}):\n    {cmt}# q : (B, h, T, d) · k/v : (B, h/groups, T, d){/cmt}\n    {k}k{/k} = jnp.{fn}repeat{/fn}({k}k{/k}, groups, axis={num}1{/num})\n    {v}v{/v} = jnp.{fn}repeat{/fn}({v}v{/v}, groups, axis={num}1{/num})\n    {kw}return{/kw} {fn}mha{/fn}({q}q{/q}, {k}k{/k}, {v}v{/v})",
      impl: { class: "repeat_kv · Qwen3_5MoeAttention", anchor: HF },
      papers: [
        {
          title: "Ainslie et al. · GQA",
          url: "https://arxiv.org/abs/2305.13245",
        },
        {
          title: "Shazeer · Multi-Query Attention",
          url: "https://arxiv.org/abs/1911.02150",
        },
      ],
    },
  },
  {
    id: "06",
    tier: "plumbing",
    year: "2023 · 2024",
    code: "QKN",
    title: "Q / K normalisation",
    summary:
      "RMSNorm the Q and K vectors per head before the dot product. Bounds |q·k|, stops softmax from collapsing at scale.",
    dim: "per-head · pre-RoPE",
    inherits: ["01", "03"],
    kind: "edit",
    group: "decoder",
    lane: "full",
    glyph: "qkn",
    sizing: { detail: "γ_q, γ_k : d_head = 128 each" },
    detail: {
      purpose:
        "Keep attention logits from exploding at BF16 / long context — where a single Q·K pair can dominate the softmax and kill gradients.",
      mechanism:
        "After Q and K are reshaped into heads (but before RoPE), apply a per-head `RMSNorm`. Q and K each get their own `γ`. Magnitudes are bounded to roughly `O(√d_h) · γ`, so the dot product stays in a workable range.",
      innovation:
        "Trivial to add (two extra norms on small tensors), but it's what keeps 80B-A3B-scale models trainable in BF16 without attention-logit spikes.",
      prior:
        "Scale-by-√d (Vaswani 2017) was the first guardrail. Logit-soft-capping (Gemma 2) is a different point on the same axis. QK-Norm (Henry 2020 · Dehghani 2023) beat both in practice.",
      formula: "q = rmsnorm(q)   # per head, before RoPE\nk = rmsnorm(k)",
      jax:
        "{kw}def{/kw} {fn}qk_norm{/fn}({q}q{/q}, {k}k{/k}, {num}gq{/num}, {num}gk{/num}):\n    {q}q{/q} = {fn}rms_norm{/fn}({q}q{/q}, {num}gq{/num})   {cmt}# per-head{/cmt}\n    {k}k{/k} = {fn}rms_norm{/fn}({k}k{/k}, {num}gk{/num})\n    {kw}return{/kw} {q}q{/q}, {k}k{/k}",
      impl: { class: "self.q_norm · self.k_norm", anchor: HF },
      papers: [
        {
          title: "Henry et al. · Query-Key Normalization",
          url: "https://arxiv.org/abs/2010.04245",
        },
      ],
    },
  },
  {
    id: "07",
    year: "2017 · 2021 · 2022",
    code: "MoE",
    title: "Sparse mixture of experts",
    summary:
      "Replace the FFN with N experts plus a router. Only the top-k experts run per token. Active compute ∼ k / N.",
    dim: "N experts · top-k",
    inherits: ["04"],
    kind: "edit",
    group: "decoder",
    lane: "ffn",
    glyph: "moe",
    sizing: {
      detail: "N = 128 experts · top-k = 8 · d_expert ≈ 1 408",
      share: "≈ 95 % of total params · ~9 % active per token",
    },
    detail: {
      purpose:
        "Decouple *active compute* from *parameter count*: keep per-token FLOPs constant while scaling model knowledge.",
      mechanism:
        "A linear router scores each token across `N` experts; `softmax + top-k` picks the `k` highest, weights are re-normalised across the k. Only those `k` experts' `(gate, up, down)` projections run. Losses: load-balancing auxiliary (Switch) keeps experts utilised.",
      innovation:
        "Early MoE (Shazeer 2017) had bigger/fewer experts. Modern fine-grained MoE (DeepSeekMoE) uses many small experts — easier to specialise, better load balance. Qwen3.5-MoE follows this pattern.",
      prior:
        "Dense FFN (step 04). Conditional computation (Bengio 2013), gated mixture-of-experts (Jacobs 1991) were the conceptual ancestors.",
      formula: "token → router → top-k → Σ (gate_i · expert_i(token))",
      jax:
        "{kw}def{/kw} {fn}moe{/fn}(x, W_router, experts, k={num}2{/num}):\n    logits = x @ W_router\n    probs  = jax.nn.{fn}softmax{/fn}(logits, -{num}1{/num})\n    val, idx = jax.lax.{fn}top_k{/fn}(probs, k)\n    val = val / val.sum(-{num}1{/num}, keepdims={kw}True{/kw})\n    {kw}return{/kw} {fn}gather_and_sum{/fn}(x, experts, idx, val)",
      impl: {
        class: "Qwen3_5MoeTopKRouter · Qwen3_5MoeExperts",
        anchor: HF,
      },
      papers: [
        {
          title:
            "Shazeer et al. · Outrageously Large Neural Networks (sparse MoE)",
          url: "https://arxiv.org/abs/1701.06538",
        },
        {
          title: "Fedus et al. · Switch Transformer",
          url: "https://arxiv.org/abs/2101.03961",
        },
        { title: "GShard · Lepikhin et al.", url: "https://arxiv.org/abs/2006.16668" },
      ],
    },
  },
  {
    id: "08",
    year: "2024",
    code: "SHR",
    title: "Shared expert",
    summary:
      "Keep one dense expert always on to absorb common knowledge; let routed experts specialise. Sigmoid-gated shared path.",
    dim: "1 dense + N routed",
    inherits: ["07"],
    kind: "edit",
    group: "decoder",
    lane: "ffn",
    glyph: "shared",
    sizing: {
      detail: "1 always-on dense expert + sigmoid gate",
      share: "≈ 1 % of total · always active",
    },
    detail: {
      purpose:
        "Stop the routed experts from duplicating generic skills (grammar, word order, number facts). Common patterns go to a dense expert that every token sees.",
      mechanism:
        "The MoE output is the sum: routed top-k experts + `σ(W_sg · x) · shared_expert(x)`. The sigmoid gate lets the model dim the shared path on specialised tokens.",
      innovation:
        "Two-stream FFN: specialised + generic. DeepSeekMoE showed this improves throughput-quality frontier materially; Qwen3.5 inherits the pattern plus the extra sigmoid gate.",
      prior:
        "Plain MoE (step 07) where every expert had to learn generic skills alongside its specialty. Residual MoE variants existed but without the sigmoid modulation.",
      formula:
        "output = routed_topk(x)  +  sigmoid(W_sg · x) · shared_expert(x)",
      jax:
        "{kw}def{/kw} {fn}moe_with_shared{/fn}(x, routed, {s}shared{/s}, W_sg):\n    gate = jax.nn.{fn}sigmoid{/fn}(x @ W_sg)\n    {kw}return{/kw} {fn}routed_topk{/fn}(x, routed) + gate * {s}shared{/s}(x)",
      impl: { class: "Qwen3_5MoeSparseMoeBlock", anchor: HF },
      papers: [
        {
          title: "DeepSeekMoE · Dai et al.",
          url: "https://arxiv.org/abs/2401.06066",
        },
      ],
    },
  },
  {
    id: "09",
    year: "2020 · 2024",
    code: "ΔNET",
    title: "Gated DeltaNet",
    summary:
      "Recurrent KV memory. Decay · read-back · delta · write. O(n) compute; delta rule fixes linear attention's recall weakness.",
    dim: "O(n) · recurrent",
    inherits: ["01", "03"],
    kind: "edit",
    group: "decoder",
    lane: "linear",
    glyph: "deltanet",
    sizing: {
      detail: "state d_k × d_v · O(n) compute · O(1) memory / token",
      share: "Replaces full attention in ~75 % of layers",
    },
    detail: {
      purpose:
        "Replace O(n²) attention with an O(n) recurrent state update for the majority of layers, dramatically cutting long-context FLOPs and memory.",
      mechanism:
        "A compressed state `S ∈ ℝ^{d_k × d_v}` acts as a running KV cache. Per step: decay `S` by `exp(g_t) · S` (forget), read `v_old = S · k_t`, compute delta `δ = β_t · (v_t − v_old)`, rank-1 write `S ← S + k_t · δᵀ`, then output `o_t = S · q_t`. The Mamba-style forget gate is `g_t = −exp(A_log) · softplus(α + dt_bias)` so `S` never grows.",
      innovation:
        "The **delta rule** subtracts the part of `S` that the new key overwrites before writing — that's what stops stale values from lingering in the state. Plus Mamba-lineage components: a causal `conv1d` mixer, a z-gate, and a `FusedRMSNormGated` output. Q/K are L2-normalised inside the kernel.",
      prior:
        "Linear attention (Katharopoulos 2020) was O(n) but forgetful — recall collapsed at long range. Mamba (Gu 2023) introduced selective SSMs with a strong forget gate but without the explicit delta rule. Samba (2024) and RWKV-7 are cousins.",
      formula:
        "Decay:      S ← exp(g_t) · S\nRead-back:  v_old = S · k_t\nDelta:      δ = β_t · (v_t − v_old)\nWrite:      S ← S + k_t · δᵀ\nOutput:     o_t = S · q_t\n\ng_t = −exp(A_log) · softplus(α_t + dt_bias)",
      jax:
        "{kw}def{/kw} {fn}delta_step{/fn}({s}S{/s}, {q}q{/q}, {k}k{/k}, {v}v{/v}, g, beta):\n    {s}S{/s}   = jnp.{fn}exp{/fn}(g) * {s}S{/s}                {cmt}# decay{/cmt}\n    vo  = {s}S{/s} @ {k}k{/k}                    {cmt}# read-back{/cmt}\n    d   = beta * ({v}v{/v} - vo)           {cmt}# delta{/cmt}\n    {s}S{/s}   = {s}S{/s} + jnp.{fn}outer{/fn}({k}k{/k}, d)      {cmt}# rank-1 write{/cmt}\n    {kw}return{/kw} {s}S{/s}, {s}S{/s} @ {q}q{/q}",
      impl: { class: "Qwen3_5MoeGatedDeltaNet", anchor: HF },
      papers: [
        {
          title: "Katharopoulos et al. · Linear attention (is FAT)",
          url: "https://arxiv.org/abs/2006.16236",
        },
        {
          title: "Yang et al. · Gated Delta Networks",
          url: "https://arxiv.org/abs/2412.06464",
        },
        {
          title: "Gu & Dao · Mamba",
          url: "https://arxiv.org/abs/2312.00752",
        },
      ],
    },
  },
  {
    id: "10",
    year: "2024 · 2025",
    code: "HYB",
    title: "Hybrid attention stack",
    summary:
      "Most layers are linear; a few softmax layers handle needle-in-haystack recall. Dispatched per-layer.",
    dim: "linear · linear · full",
    inherits: ["05", "09"],
    kind: "edit",
    group: "decoder",
    lane: "dispatch",
    glyph: "hybrid",
    sizing: {
      detail: "~3 : 1 linear : full · 0 trainable params",
    },
    detail: {
      purpose:
        "Get the compute / memory win of linear attention without losing the pinpoint recall of softmax.",
      mechanism:
        "`config.layer_types[i]` is a list of strings per layer. The `DecoderLayer` dispatches: `linear_attention → GatedDeltaNet`, `full_attention → MHA+GQA+QKN+RoPE`. Qwen3.5 uses roughly 3:1 linear-to-full.",
      innovation:
        "The synthesis works surprisingly well: majority-linear carries bulk compute cheaply, the occasional full layer handles long-range lookups. Jamba (AI21) proved the concept at scale; everyone else followed.",
      prior:
        "Pure-linear models (RWKV, Mamba) struggled on recall benchmarks. Pure-softmax scaled poorly. Hybrid existed as hand-tuned configs before being baked into architectures.",
      formula:
        "layer 0:  linear_attention\nlayer 1:  linear_attention\nlayer 2:  linear_attention\nlayer 3:  full_attention      ← sparse softmax layer\nlayer 4:  linear_attention\n   ...",
      jax:
        "{kw}def{/kw} {fn}decoder_layer{/fn}(x, kind, state):\n    {kw}if{/kw} kind == {str}'linear_attention'{/str}:\n        y, state = {fn}gated_deltanet{/fn}(x, state)\n    {kw}else{/kw}:\n        y = {fn}gated_mha{/fn}(x)\n    {kw}return{/kw} x + y, state",
      impl: { class: "Qwen3_5MoeDecoderLayer", anchor: HF },
      papers: [
        {
          title: "Jamba · AI21",
          url: "https://arxiv.org/abs/2403.19887",
        },
        {
          title: "Samba · Microsoft",
          url: "https://arxiv.org/abs/2406.07522",
        },
      ],
    },
  },
  {
    id: "11a",
    year: "2024 · 2025",
    code: "GAT",
    title: "Gated attention output",
    summary:
      "`q_proj` emits 2× head-dim; half is Q, half is a sigmoid gate applied to attn_output before o_proj.",
    dim: "σ(gate) ⊙ attn_out",
    inherits: ["01", "06"],
    kind: "polish",
    group: "decoder",
    lane: "full",
    glyph: "gatedout",
    sizing: {
      detail: "q_proj → h · d_head · 2 · gate chunked from Q",
      share: "≈ +0.5 % params vs plain MHA output",
    },
    detail: {
      purpose:
        "Let the model dim individual heads per token — a cheap, token-wise volume knob on attention output.",
      mechanism:
        "`q_proj` is widened so each head produces both a query and a gate of the same shape. After the attention dot-product, the per-head output is multiplied elementwise by `σ(gate)` before the `o_proj` mix. The gate costs one extra projection per token and no attention FLOPs.",
      innovation:
        "Ports the output-gating pattern from SSM / Mamba-family blocks into softmax attention. Same rationale as gating in GLU-style FFNs: multiplicative control without adding a separate parameterised path.",
      prior:
        "Plain MHA (step 01) had no per-head output gate. Mamba (2023) introduced `z`-gated SSM output. Gemma 2 used logit-soft-capping as a different lever on attention magnitude.",
      formula:
        "q, gate = split(q_proj(x), 2, axis=-1)    # half Q, half gate\nattn    = softmax(q · kᵀ / √d) · v\nout     = attn * σ(gate)                  # <— polish\nreturn    o_proj(out)",
      jax:
        "{kw}def{/kw} {fn}gated_attn_output{/fn}(x, {num}W_q_double{/num}, {num}W_o{/num}):\n    qg  = x @ {num}W_q_double{/num}            {cmt}# (..., h*d*2){/cmt}\n    {q}q{/q}, g = jnp.{fn}split{/fn}(qg, {num}2{/num}, axis=-{num}1{/num})\n    out = {fn}attention{/fn}({q}q{/q}, ...)\n    out = out * jax.nn.{fn}sigmoid{/fn}(g)\n    {kw}return{/kw} out @ {num}W_o{/num}",
      impl: { class: "Qwen3_5MoeAttention.forward", anchor: HF },
      papers: [
        { title: "Qwen3.5 release · 2025", url: "https://qwen.ai" },
        { title: "Gu & Dao · Mamba (z-gated output)", url: "https://arxiv.org/abs/2312.00752" },
      ],
    },
  },
  {
    id: "11b",
    tier: "plumbing",
    year: "2024 · 2025",
    code: "ZRM",
    title: "Zero-centred RMSNorm",
    summary:
      "γ inits at 0, norm applies as x/RMS(x) · (1 + γ). Identity at step 0 rather than fighting an arbitrary γ = 1.",
    dim: "y = x/RMS(x) · (1 + γ)",
    inherits: ["03"],
    kind: "polish",
    group: "decoder",
    lane: "pre",
    glyph: "zrms",
    sizing: {
      detail: "γ : d_model · init 0 (classic was 1)",
      share: "same param count as classic RMSNorm",
    },
    detail: {
      purpose:
        "Keep the residual stream exactly pass-through at initialisation. Training never has to un-learn an arbitrary γ = 1 scaling.",
      mechanism:
        "`self.weight` is initialised with `zeros()` instead of `ones()`. The forward pass applies `(1.0 + γ)` rather than `γ`. With γ = 0 at step 0, the norm is the identity on the post-RMS direction; γ drifts away from 0 only as gradients warrant.",
      innovation:
        "Tiny change, no extra parameters. Combines with pre-norm placement to give a cleaner residual stream. Observed to marginally improve loss at equal compute in the Gemma 2 → Qwen3.5 era.",
      prior:
        "Classic LayerNorm/RMSNorm (Ba 2016, Zhang 2019) init γ = 1. Gemma 2 (2024) was the first mainstream model to flip the init; Qwen3.5 adopts it everywhere the stack uses RMSNorm.",
      formula:
        "classic RMS:   y = x / RMS(x) · γ        γ init 1\nQwen3.5 RMS:   y = x / RMS(x) · (1 + γ)  γ init 0",
      jax:
        "{kw}def{/kw} {fn}rms_zero_centred{/fn}(x, gamma, eps={num}1e-6{/num}):\n    {cmt}# gamma init zeros(d_model){/cmt}\n    rms = jnp.{fn}sqrt{/fn}((x ** {num}2{/num}).mean(-{num}1{/num}, keepdims={kw}True{/kw}) + eps)\n    {kw}return{/kw} x / rms * ({num}1.0{/num} + gamma)",
      impl: { class: "Qwen3_5MoeRMSNorm", anchor: HF },
      papers: [
        { title: "Gemma 2 · Google", url: "https://arxiv.org/abs/2408.00118" },
      ],
    },
  },
  {
    id: "11c",
    year: "2025",
    code: "IMR",
    title: "Interleaved M-RoPE",
    summary:
      "Frequency layout is [THW·THW·THW…] instead of chunked [TTT…HHH…WWW]. Neighbouring dims sit close across modalities.",
    dim: "mrope_section = [11, 11, 10]",
    inherits: ["02"],
    kind: "polish",
    group: "decoder",
    lane: "full",
    glyph: "mrope",
    sizing: {
      detail: "section [11,11,10] · interleaved per-dim",
      share: "no params · reshape of RoPE output",
    },
    detail: {
      purpose:
        "Keep temporally and spatially adjacent rotary frequencies adjacent in the head dimension, so attention sees a smoother modality interleave instead of three separate frequency blocks.",
      mechanism:
        "`Qwen3_5MoeTextRotaryEmbedding` keeps the T axis as the base and, for each T slot, overwrites strided positions with H and W frequencies. The stride is 3, and `mrope_section = [11, 11, 10]` tells the kernel how many dims each modality owns. The output tensor reads `[T H W T H W T H W …]` rather than `[TTT…HHH…WWW]`.",
      innovation:
        "Same number of rotary dims, same frequencies — just a permutation. Empirically helps the model transfer spatial/temporal priors across modalities without touching attention.",
      prior:
        "Qwen2-VL / Qwen2.5-VL used the chunked layout (all T dims first, then all H, then all W). Chunking was simpler to implement but put related frequencies far apart in head-dim.",
      formula:
        "Qwen2-VL:   [T₀ T₁ … T₁₀   H₀ H₁ … H₁₀   W₀ W₁ … W₉]\nQwen3.5:    [T₀ H₀ W₀   T₁ H₁ W₁   T₂ H₂ W₂ …]",
      jax:
        "{kw}def{/kw} {fn}interleave_mrope{/fn}(freqs, section):\n    {cmt}# freqs: (3, ..., d_head/2){/cmt}\n    t = freqs[{num}0{/num}]\n    {kw}for{/kw} dim, offset {kw}in{/kw} {fn}enumerate{/fn}(({num}1{/num}, {num}2{/num}), start={num}1{/num}):\n        length = section[dim] * {num}3{/num}\n        idx    = {fn}slice{/fn}(offset, length, {num}3{/num})\n        t = t.at[..., idx].{fn}set{/fn}(freqs[dim, ..., idx])\n    {kw}return{/kw} t",
      impl: {
        class: "Qwen3_5MoeTextRotaryEmbedding.apply_interleaved_mrope",
        anchor: HF,
      },
      papers: [
        { title: "Qwen2-VL · Enhanced Perception (chunked M-RoPE)", url: "https://arxiv.org/abs/2409.12191" },
        { title: "Qwen3.5 release · 2025", url: "https://qwen.ai" },
      ],
    },
  },

  /* ═════ GROUP · HEAD ══════════════════════════════════════════ */
  {
    id: "H1",
    tier: "plumbing",
    year: "2019 · 2025",
    code: "FIN",
    title: "Final RMSNorm",
    summary:
      "One last zero-centred RMSNorm on the residual stream before the LM head.",
    dim: "d_model → d_model",
    inherits: ["03", "11b"],
    kind: "system",
    group: "head",
    glyph: "finalnorm",
    sizing: { detail: "γ : 4 096 · single norm before unembed" },
    detail: {
      purpose:
        "Calibrate the magnitude of the final hidden state before it hits the huge vocab projection.",
      mechanism:
        "Same `Qwen3_5MoeRMSNorm` used everywhere else — `γ` init 0, `y = x / RMS(x) · (1 + γ)`.",
      innovation:
        "Nothing new; the polish from step 11 applies here too.",
      prior: "Pre-norm stacks have always ended with one output norm.",
      formula: "y = x / √(mean(x²) + ε) · (1 + γ)",
      impl: { class: "Qwen3_5MoeTextModel.norm", anchor: HF },
      papers: [],
    },
  },
  {
    id: "H2",
    year: "2017 · 2025",
    code: "LMH",
    title: "LM head · unembed",
    summary:
      "Linear projection from d_model to vocab. Weight-tied to the embed table.",
    dim: "d_model → vocab",
    inherits: ["E1"],
    kind: "system",
    group: "head",
    glyph: "lmhead",
    sizing: {
      detail: "tied to W_E · 4 096 → 151 936",
      share: "0 added params · weight-tied",
    },
    detail: {
      purpose:
        "Turn the final hidden state into logits over the vocabulary.",
      mechanism:
        "`logits = hidden @ lm_head.weightᵀ`. The weight is tied to `embed_tokens.weight` via `_tied_weights_keys`.",
      innovation:
        "Weight tying is standard; no Qwen3.5-specific twist here.",
      prior: "Every decoder-only transformer does this.",
      formula: "logits = hidden @ Wᵀ_embed    # (B, T, vocab)",
      jax:
        "{kw}def{/kw} {fn}lm_head{/fn}(hidden, {num}W_E{/num}):\n    {kw}return{/kw} hidden @ {num}W_E{/num}.T",
      impl: { class: "Qwen3_5MoeForCausalLM.lm_head", anchor: HF },
      papers: [
        {
          title: "Press & Wolf · Tied embeddings",
          url: "https://arxiv.org/abs/1608.05859",
        },
      ],
    },
  },
  {
    id: "H3",
    year: "2024 · 2025",
    code: "MTP",
    title: "Multi-token prediction",
    summary:
      "K small transformer blocks chained after the base LM head. Each predicts a further-ahead token, giving draft tokens for speculative decoding.",
    dim: "K heads · +1 token each",
    inherits: ["H2"],
    kind: "dropped",
    group: "head",
    glyph: "mtp",
    sizing: {
      detail: "K ≈ 3 · each ≈ 1 small block + LM head",
      share: "≈ 1–2 % of total params · weights present, dropped by HF loader",
    },
    detail: {
      purpose:
        "Train extra small transformer blocks that predict tokens K steps ahead — improves the base representation and gives cheap draft tokens for speculative decoding at inference.",
      mechanism:
        "`K` additional blocks chained after the main model. Block `i` takes the previous hidden state and predicts token `t+i+1` non-autoregressively. Each has its own small LM head.",
      innovation:
        "DeepSeek-V3 popularised MTP at scale. Qwen3.5's checkpoint carries the weights.",
      prior:
        "Medusa (2024) — parallel speculative heads. Gloeckle et al. (Meta 2024) — multi-token prediction for LMs.",
      note:
        "The transformers port silently drops these keys: `_keys_to_ignore_on_load_unexpected = [r'^mtp.*']`. To use native MTP you implement the heads on top.",
      impl: {
        class: "(not in HF) — see Qwen reference inference stack",
        anchor: HF,
      },
      papers: [
        {
          title: "DeepSeek-V3 · MTP",
          url: "https://arxiv.org/abs/2412.19437",
        },
        {
          title: "Gloeckle et al. · Better & Faster LMs via MTP",
          url: "https://arxiv.org/abs/2404.19737",
        },
        {
          title: "Medusa",
          url: "https://arxiv.org/abs/2401.10774",
        },
      ],
    },
  },
  {
    id: "H4",
    tier: "plumbing",
    year: "2019 · 2023",
    code: "SMP",
    title: "Token sampling",
    summary:
      "Greedy / top-k / top-p / temperature — the policy that turns logits into one sampled token.",
    dim: "vocab → token",
    inherits: ["H2"],
    kind: "system",
    group: "head",
    glyph: "sampling",
    sizing: { detail: "T · top-k · top-p · 0 trainable params" },
    detail: {
      purpose:
        "Choose the next token from the distribution over vocab. This is the only non-deterministic part of inference.",
      mechanism:
        "Apply temperature (divide logits by `T`), optional top-`k` (keep top `K` logits, mask rest to `−∞`), optional top-`p` / nucleus (keep smallest set whose cumulative prob `≥ p`). Then softmax and sample.",
      innovation:
        "Nucleus sampling (Holtzman 2020) mostly replaced pure top-k for open-ended generation. Min-p (2023) and Mirostat are more recent tweaks.",
      prior:
        "Greedy argmax / beam search (translation-era). Pure softmax sampling was unstable at low-quality tails.",
      formula: "p = softmax(logits / T)\nmask top-k or top-p\ntoken = sample(p)",
      jax:
        "{kw}def{/kw} {fn}sample{/fn}(logits, T={num}1.0{/num}, top_p={num}0.9{/num}, key=jax.random.key({num}0{/num})):\n    logits = logits / T\n    {cmt}# nucleus mask omitted for brevity{/cmt}\n    {kw}return{/kw} jax.random.{fn}categorical{/fn}(key, logits)",
      impl: { class: "GenerationMixin.generate · sampling utils" },
      papers: [
        {
          title: "Holtzman et al. · The Curious Case of Neural Text Degeneration",
          url: "https://arxiv.org/abs/1904.09751",
        },
      ],
    },
  },
];

/* back-compat export under the old name for existing imports */
export const TEXT_TOWER_STEPS = ARCH_STEPS;
