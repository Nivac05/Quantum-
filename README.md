<div align="center">

# ⚛️ Quantum-Aware Anti-Money Laundering Detection

### Detecting hidden money-laundering networks through graph modeling, QUBO optimization & simulated annealing

![Python](https://img.shields.io/badge/Python-3.12-3776AB?style=for-the-badge\&logo=python\&logoColor=white)
![NetworkX](https://img.shields.io/badge/NetworkX-Graph%20Analytics-4B8BBE?style=for-the-badge)
![D--Wave](https://img.shields.io/badge/D--Wave-Ocean%20SDK-008CD1?style=for-the-badge)
![QUBO](https://img.shields.io/badge/QUBO-Optimization-8A2BE2?style=for-the-badge)
![AML](https://img.shields.io/badge/AML-Financial%20Crime-CC3333?style=for-the-badge)

**A graph-based financial crime detection framework that formulates hidden laundering-network discovery as a Quadratic Unconstrained Binary Optimization problem, creating a path from classical simulated annealing toward hybrid and quantum annealing solvers.**

[Overview](#-overview) •
[Architecture](#️-system-architecture) •
[QUBO](#️-qubo-formulation) •
[Results](#-experimental-results) •
[Visualizations](#-model--graph-visualizations) •
[Run](#-getting-started)

</div>

---

## 📌 Overview

Traditional Anti-Money Laundering systems often rely on fixed rules, transaction thresholds, and isolated alerts.

The problem is that sophisticated laundering rarely happens in isolation.

Funds may travel through:

* circular transaction chains
* fan-in structures
* fan-out structures
* intermediary or bridge accounts
* dense local transaction communities
* multiple seemingly legitimate accounts

This project treats a financial system as a **directed transaction graph** and approaches AML detection as a **combinatorial network optimization problem** rather than only a conventional classification problem.

The core pipeline:

```text
Financial Transactions
        ↓
Directed Graph
        ↓
Structural Risk Analysis
        ↓
Suspicious Subgraphs
        ↓
QUBO Formulation
        ↓
Simulated Annealing
        ↓
Hidden Laundering Networks
```

The resulting QUBO formulation is compatible with **classical annealing algorithms** and provides a foundation for future **hybrid/quantum annealing experiments**.

---

# 🎯 Problem Statement

Money laundering networks deliberately obscure the origin and destination of funds through complex transaction structures.

Two particularly important motifs are:

### 🔄 Cyclic Flow

Money circulates through several accounts before eventually returning toward its origin.

```text
Account A
   │
   ▼
Account B
   │
   ▼
Account C
   │
   ▼
Account D
   │
   └──────────► Account A
```

These circular flows can help obscure the original source of funds through multiple intermediary accounts.

### 🔻 Fan-In

Funds from multiple accounts converge into a common destination.

```text
Account A ─────┐
Account B ─────┤
Account C ─────┼──► Target Account
Account D ─────┤
Account E ─────┘
```

Such structures can represent aggregation of funds through coordinated accounts.

Instead of examining transactions independently, this system searches for **network structures** that capture relationships between accounts and transactions.

---

# ✨ Key Features

| Feature                                   | Description                                                           |
| ----------------------------------------- | --------------------------------------------------------------------- |
| 🕸 **Transaction Graph Modeling**         | Converts financial accounts and transactions into a directed graph    |
| 🔎 **Suspicious Neighborhood Extraction** | Extracts localized 2-hop ego networks around suspicious activity      |
| ⚛️ **QUBO Optimization**                  | Expresses suspicious-edge selection as binary optimization            |
| 🔄 **Cycle-Aware Detection**              | Encourages transaction structures associated with circular flows      |
| 🔻 **Fan-In Detection**                   | Captures convergence patterns across multiple accounts                |
| 🔥 **Risk-Aware Edge Scoring**            | Prioritizes high-value, fraud-linked and suspicious transactions      |
| 🧮 **Simulated Annealing**                | Solves QUBO instances through the D-Wave Ocean ecosystem              |
| 📊 **Graph Visualization**                | Produces interpretable visualizations of suspicious networks          |
| 📈 **Threshold Analysis**                 | Studies precision, recall, F1 and accuracy across decision thresholds |
| 🚀 **Quantum-Ready Design**               | Allows future migration toward hybrid/quantum annealing solvers       |

---

# 🗃 Dataset

The system models a synthetic but realistic banking environment using three interconnected datasets.

## Accounts

Each account becomes a **node** in the transaction graph.

Typical attributes include:

```text
ACCOUNT_ID
CUSTOMER_ID
INIT_BALANCE
COUNTRY
ACCOUNT_TYPE
IS_FRAUD
TX_BEHAVIOR_ID
```

### Scale

```text
10,000 accounts
```

---

## Transactions

Every financial transaction becomes a **directed edge**:

```text
Sender ── transaction ──► Receiver
```

Transaction attributes include:

```text
TX_ID
SENDER_ACCOUNT_ID
RECEIVER_ACCOUNT_ID
TX_TYPE
TX_AMOUNT
TIMESTAMP
IS_FRAUD
ALERT_ID
```

### Scale

```text
1,323,234 transactions
```

---

## AML Alerts

Known suspicious transactions provide ground-truth information for evaluation.

The dataset includes patterns such as:

```text
fan_in
cycle
```

### Scale

```text
1,719 AML alerts
```

Only approximately **0.13% of transactions are alerted**, making the evaluation strongly imbalanced and more representative of fraud-detection conditions.

---

# 🕸 Financial Transaction Graph

The financial data is transformed into a directed graph:

```text
G = (V, E)
```

where:

```text
V = bank accounts
E = financial transactions
```

Each account node carries account-level information, while each directed edge contains transaction-level attributes.

A simplified example:

```text
                     ₹12,000
              ┌──────────────────┐
              │                  ▼
         ┌─────────┐        ┌─────────┐
         │Account A│        │Account B│
         └────┬────┘        └────┬────┘
              │                  │
        ₹42K  │                  │ ₹18K
              ▼                  ▼
         ┌─────────┐        ┌─────────┐
         │Account C│───────►│Account D│
         └─────────┘  ₹31K  └────┬────┘
              ▲                  │
              └──────────────────┘
                    ₹25K
```

This representation preserves relational structures that disappear when transactions are analyzed independently.

---

# 🏗️ System Architecture

```text
┌─────────────────────────────────────────────┐
│             FINANCIAL DATA                  │
│                                             │
│    Accounts   Transactions   AML Alerts     │
└─────────────────────┬───────────────────────┘
                      │
                      ▼
┌─────────────────────────────────────────────┐
│        DATA INGESTION & PREPROCESSING       │
│                                             │
│   Type Conversion • Cleaning • Key Mapping  │
└─────────────────────┬───────────────────────┘
                      │
                      ▼
┌─────────────────────────────────────────────┐
│          TRANSACTION GRAPH ENGINE           │
│                                             │
│         NetworkX Directed Graph             │
│     Accounts = Nodes • Txns = Edges         │
└─────────────────────┬───────────────────────┘
                      │
                      ▼
┌─────────────────────────────────────────────┐
│        SUSPICIOUS SUBGRAPH EXTRACTION       │
│                                             │
│             2-Hop Ego Networks              │
└─────────────────────┬───────────────────────┘
                      │
                      ▼
┌─────────────────────────────────────────────┐
│              QUBO FORMULATION               │
│                                             │
│ Rewards • Flow Constraints • Sparsity       │
└─────────────────────┬───────────────────────┘
                      │
                      ▼
┌─────────────────────────────────────────────┐
│           ANNEALING OPTIMIZATION            │
│                                             │
│       D-Wave SimulatedAnnealingSampler      │
└─────────────────────┬───────────────────────┘
                      │
                      ▼
┌─────────────────────────────────────────────┐
│         DETECTED LAUNDERING NETWORK         │
│                                             │
│      Cycles • Fan-In • Suspicious Paths     │
└─────────────────────┬───────────────────────┘
                      │
                      ▼
┌─────────────────────────────────────────────┐
│           ANALYTICS & VISUALIZATION         │
│                                             │
│ Graphs • Metrics • Threshold Evaluation     │
└─────────────────────────────────────────────┘
```

---

# 🔎 Suspicious Subgraph Extraction

Running combinatorial optimization directly across more than **1.3 million transaction edges** would create an unnecessarily large optimization space.

Instead, the system localizes its search.

```text
Suspicious Seed / Alert
          │
          ▼
    1-Hop Neighbors
          │
          ▼
    2-Hop Neighbors
          │
          ▼
   Candidate Subgraph
          │
          ▼
    QUBO Optimization
```

This preserves useful local financial context while reducing the size of the optimization problem.

### Current extraction results

```text
Extracted subgraphs : 89
Minimum nodes       : 6
Maximum nodes       : 251
Average nodes       : 20.43
```

Most extracted networks are relatively compact, while larger neighborhoods capture more complex transaction structures.

---

# ⚛️ QUBO Formulation

The core optimization stage transforms suspicious-network detection into a **Quadratic Unconstrained Binary Optimization problem**.

For every transaction edge:

```text
xₑ = 1  → transaction selected
xₑ = 0  → transaction excluded
```

The optimizer searches for the binary configuration that minimizes the total QUBO energy.

---

## Objective

The model combines three major components.

### 1. Suspicious Edge Reward

Edges receive stronger rewards when they contain signals such as:

* high transaction amounts
* fraud-linked activity
* direct AML alert association

Conceptually:

```text
Suspicious transaction
          ↓
     Larger reward
          ↓
More likely to be selected
```

---

### 2. Flow-Conservation Penalty

For each node, the model evaluates the relationship between selected incoming and outgoing edges:

```text
Incoming Selected Flow
          ↕
Outgoing Selected Flow
```

Penalizing large imbalances encourages coherent transaction structures and can favor connected paths and cyclic flows.

---

### 3. Sparsity Penalty

Selecting every available transaction would produce a meaningless solution.

The sparsity component discourages:

```text
SELECT EVERYTHING
```

and pushes the optimizer toward smaller, more informative suspicious networks.

---

## Overall Optimization Logic

```text
          High-value edges
                 +
          Fraud-linked edges
                 +
           Alerted edges
                 ↓
              REWARD
                 │
                 ▼
       ┌───────────────────┐
       │   QUBO ENERGY     │
       └───────────────────┘
           ▲           ▲
           │           │
       Flow penalty  Sparsity
           │           │
           └─────┬─────┘
                 ▼
         Low-energy set
       of suspicious edges
```

---

# 🧮 Why QUBO?

QUBO represents the problem using binary variables and quadratic interactions.

That provides a common optimization representation that can be tackled by multiple solver families:

```text
                  QUBO
                    │
       ┌────────────┴────────────┐
       ▼                         ▼
Classical Annealing       Hybrid / Quantum
       │                         │
       ▼                         ▼
SimulatedAnnealing      D-Wave Solvers
```

The current implementation therefore **does not require quantum hardware**.

Classical simulated annealing acts as the proof-of-concept solver while retaining a formulation that can later be evaluated using hybrid or quantum annealing approaches.

---

# 🔥 Simulated Annealing

The Binary Quadratic Model is currently solved using the **D-Wave Ocean SDK** with a classical simulated annealing sampler.

At a high level:

```text
Initial Candidate
       │
       ▼
Evaluate Energy
       │
       ▼
Modify Edge Selection
       │
   ┌───┴───┐
   ▼       ▼
Better?   Worse?
   │       │
Accept   May accept
   │     based on temperature
   └───┬───┘
       ▼
Gradual Cooling
       │
       ▼
Low-Energy Solution
```

Occasionally accepting higher-energy states allows the optimization process to escape local minima before gradually converging.

---

# 📊 Experimental Results

## Graph Scale

| Metric               |         Value |
| -------------------- | ------------: |
| Accounts / Nodes     |    **10,000** |
| Transactions / Edges | **1,323,234** |
| AML Alerts           |     **1,719** |
| Alerted Transactions |   **≈ 0.13%** |
| Average Graph Degree |     **13.79** |
| Maximum Degree       |       **217** |

The full transaction graph exhibits a **heavy-tailed degree distribution**, with a small number of highly connected hub accounts and many lower-degree accounts.

<img width="1137" height="715" alt="image" src="https://github.com/user-attachments/assets/58b7bede-6104-4e10-989d-7d708d50dfd1" />


<p align="center">
  <img src="assets/degree_distribution.png" alt="Degree Distribution of Full Transaction Graph" width="850">
</p>

<p align="center">
  <em>Degree distribution of the full financial transaction graph shown on a logarithmic count scale.</em>
</p>

The distribution highlights the heterogeneous connectivity of the financial network. Highly connected accounts are particularly relevant in graph-based AML analysis because they may participate in large transaction communities or act as intermediary hubs.

---

## Suspicious Subgraphs

| Metric              |    Result |
| ------------------- | --------: |
| Extracted Subgraphs |    **89** |
| Minimum Nodes       |     **6** |
| Maximum Nodes       |   **251** |
| Mean Nodes          | **20.43** |

Most extracted networks contain relatively few nodes, making them substantially more manageable for QUBO construction than the complete million-edge transaction graph.

---

# 🎯 QUBO Recovery Results

The QUBO proof-of-concept was evaluated with classical simulated annealing on an initial subset of suspicious subgraphs.

```text
Average recovered alerts : 15.10 / subgraph
Minimum recovered         : 1
Maximum recovered         : 44
Zero-recovery subgraphs   : 0
```

Known alerted edges were recovered in every evaluated subgraph in the reported proof-of-concept experiment.

---

# 📈 Detection Performance

Post-hoc evaluation against ground-truth fraud labels produced:

<div align="center">

| Metric                 |      Score |
| ---------------------- | ---------: |
| **ROC-AUC**            | **0.9764** |
| **F1 Score**           | **0.7302** |
| **Selected Threshold** |  **0.591** |

</div>

The ROC-AUC indicates strong ranking separation between lower-risk and higher-risk observations in the reported evaluation.

Because AML detection is heavily imbalanced, however, accuracy alone can be misleading. The system therefore also analyzes **precision, recall and F1 across decision thresholds**.

<img width="1425" height="651" alt="image" src="https://github.com/user-attachments/assets/a5342cc8-ba6d-49eb-a990-b41e12c04295" />

<p align="center">
  <img src="assets/threshold_metrics.png" alt="Precision Recall F1 and Accuracy versus Threshold" width="900">
</p>

<p align="center">
  <em>Precision, recall, F1 and accuracy across classification thresholds. The selected operating threshold is approximately 0.591.</em>
</p>

The threshold analysis illustrates the central trade-off in AML detection:

```text
Lower threshold
      ↓
Higher Recall
      ↓
More suspicious activity captured
      ↓
More false positives


Higher threshold
      ↓
Higher Precision
      ↓
Stricter alerts
      ↓
Greater chance of missed suspicious activity
```

The selected threshold around **0.591** lies near the region where the F1 score reaches its best observed balance between precision and recall.

---

# 🔬 Model & Graph Visualizations

## Suspicious Cycle Example

One extracted network provides an interpretable example of a **cycle-type AML alert**.

The visualized example corresponds to:

```text
Alert Type : CYCLE
Alert ID   : 304
Nodes      : 17
Edges      : 21
```

<img width="1096" height="741" alt="image" src="https://github.com/user-attachments/assets/9cfe1b15-3f50-4605-a870-f55768851448" />

<p align="center">
  <img src="assets/suspicious_cycle_304.png" alt="Suspicious Cycle Network for Alert 304" width="850">
</p>

<p align="center">
  <em>Suspicious transaction neighborhood associated with cycle Alert ID 304.</em>
</p>

The graph makes the model's output considerably more interpretable than a single fraud probability.

Instead of simply producing:

```text
Suspicious = True
```

an investigator can inspect:

* which accounts are connected
* which accounts participate in the alert
* potential hub accounts
* suspicious transaction edges
* circular or converging transaction paths
* the local topology surrounding the flagged activity

This structural view is particularly valuable when investigating coordinated financial behavior.

---

# 🧠 Interpretability

One major advantage of graph-based optimization is that detections can be tied back to an explicit network structure.

A conventional model might return:

```text
Fraud probability = 0.93
```

A graph-based system can instead expose the relationships behind the decision:

```text
Account A
    │
    ▼
Account B
    │
    ▼
Account C
    │
    ▼
Account D
    │
    └────────► Account A

Possible evidence:
↳ circular transaction flow
↳ suspicious edges
↳ unusually connected accounts
↳ high-risk transaction behavior
```

This makes the result more suitable for human inspection than a completely opaque prediction score.

---

# 📊 Visualization Gallery

<div align="center">

### Full Transaction Graph

<img src="assets/degree_distribution.png" alt="Degree Distribution" width="750">

**10,000 accounts · 1,323,234 transactions**

<br>

### Suspicious Network

<img src="assets/suspicious_cycle_304.png" alt="Suspicious Cycle Network" width="750">

**Cycle Alert 304 · 17 nodes · 21 edges**

<br>

### Threshold Analysis

<img src="assets/threshold_metrics.png" alt="Threshold Performance Analysis" width="750">

**Precision · Recall · F1 · Accuracy**

</div>

---

# 📂 Repository Structure

```text
Quantum-/
│
├── updated final.ipynb
│   └── Main graph analytics + QUBO pipeline
│
├── accounts.csv
├── alerts.csv
│
├── assets/
│   ├── degree_distribution.png
│   ├── suspicious_cycle_304.png
│   └── threshold_metrics.png
│
├── dashboard/
│   ├── index.html
│   ├── styles.css
│   └── dashboard.js
│
└── README.md
```

> The analysis pipeline also requires transaction-level data. Ensure the required transaction dataset is available locally before executing all notebook stages.

---

# 🛠 Technology Stack

### Data & Analytics

![Python](https://img.shields.io/badge/Python-3776AB?style=flat-square\&logo=python\&logoColor=white)
![Pandas](https://img.shields.io/badge/Pandas-150458?style=flat-square\&logo=pandas\&logoColor=white)

* Python 3
* Pandas
* NumPy

### Graph Analytics

* NetworkX
* directed financial graphs
* ego-network extraction
* graph topology analysis
* cycle analysis
* network motif analysis

### Optimization

* Quadratic Unconstrained Binary Optimization
* Binary Quadratic Models
* D-Wave Ocean SDK
* `dimod`
* simulated annealing

### Evaluation

* ROC-AUC
* Precision
* Recall
* F1 Score
* Accuracy
* Threshold optimization

### Visualization

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat-square\&logo=html5\&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square\&logo=javascript\&logoColor=black)

* Matplotlib
* NetworkX visualization
* HTML
* CSS
* JavaScript

---

# 🚀 Getting Started

## 1. Clone the repository

```bash
git clone https://github.com/Nivac05/Quantum-.git
cd Quantum-
```

---

## 2. Create a virtual environment

```bash
python -m venv .venv
```

### Windows

```bash
.venv\Scripts\activate
```

### macOS / Linux

```bash
source .venv/bin/activate
```

---

## 3. Install dependencies

```bash
pip install pandas numpy matplotlib networkx jupyter dwave-ocean-sdk scikit-learn
```

---

## 4. Prepare the datasets

Ensure the notebook can access:

```text
accounts.csv
alerts.csv
transactions.csv
```

The paths should match those configured inside the notebook.

---

## 5. Launch Jupyter

```bash
jupyter notebook
```

Open:

```text
updated final.ipynb
```

Then execute the analysis pipeline:

```text
Data Loading
     ↓
Preprocessing
     ↓
Graph Construction
     ↓
Structural Risk Analysis
     ↓
Subgraph Extraction
     ↓
QUBO Construction
     ↓
Simulated Annealing
     ↓
Post-hoc Evaluation
     ↓
Visualization
```

---

# 🌐 Running the Dashboard

From the repository root:

```bash
python -m http.server 8000
```

Then open:

```text
http://localhost:8000/dashboard/
```

---

# 🔬 Classical Today, Quantum-Ready Tomorrow

> **The current experiments do not run on quantum hardware.**

The present implementation uses **classical simulated annealing**.

The quantum-aware aspect of the project comes from expressing AML network detection as a **QUBO / Binary Quadratic Model**.

That provides a path toward evaluating the same optimization formulation with different solver backends:

```text
                 QUBO / BQM
                     │
          ┌──────────┴──────────┐
          ▼                     ▼
       Classical          Hybrid / Quantum
          │                     │
          ▼                     ▼
Simulated Annealing       D-Wave Solvers
```

This separation between **problem formulation** and **solver backend** allows future experiments to compare classical, hybrid, and quantum-assisted optimization without redesigning the complete AML pipeline.

---

# 🗺 Future Work

### ⚛️ Hybrid Quantum-Classical Optimization

Evaluate the QUBO models using hybrid solvers such as D-Wave's hybrid BQM solver and compare:

```text
solution quality
runtime
scalability
convergence behavior
```

against classical simulated annealing.

### 🕸 Adaptive Subgraph Discovery

Extend fixed 2-hop extraction using:

* adaptive neighborhood expansion
* Louvain community detection
* Leiden community detection

### 🧠 Richer QUBO Features

Integrate additional contextual signals directly into the objective:

* initial account balance
* country
* account type
* transaction velocity
* centrality
* round-trip behavior
* structural risk

### ⏱ Temporal AML Detection

Use transaction timestamps to investigate:

* rapid movement of funds
* transaction bursts
* structuring behavior
* evolving laundering campaigns

### 🤖 Baseline Comparison

Compare the optimization-based framework against:

* Graph Neural Networks
* Temporal GNNs
* graph transformers
* anomaly detection
* conventional fraud classifiers

---

# 💡 Why This Project Matters

Most conventional fraud models effectively ask:

```text
"Is this transaction or account suspicious?"
```

This project explores a different optimization problem:

```text
"Which connected set of transactions
best represents a suspicious
money-laundering structure?"
```

That shifts the focus from isolated prediction toward **network-level detection**.

The project therefore sits at the intersection of:

```text
Financial Crime Analytics
          ×
Graph Theory
          ×
Combinatorial Optimization
          ×
Quantum-Aware Computing
```

---

# 👥 Team

| Contributor            |
| ---------------------- |
| **Linga Adithya K**    |
| **Cavin Chandran C A** |
| **Hrishikesh R**       |
| **Sowmya A**           |

---

# 🎓 Academic Context

Developed for:

**CSE3506 · Essentials of Data Analytics**
**Vellore Institute of Technology, Chennai**

### Project

**Simulated Quantum Annealing Based Detection of Hidden Money Laundering Networks in Financial Transaction Graphs: A Graph Modeling and QUBO Formulation Approach**

---

# 🔑 Keywords

`Anti-Money Laundering` · `AML` · `Quantum Computing` · `Quantum Annealing` · `QUBO` · `Graph Analytics` · `NetworkX` · `D-Wave` · `Simulated Annealing` · `Financial Fraud` · `Optimization` · `Graph Theory` · `Financial Networks`

---

<div align="center">

## ⚛️ From 1.3 million transactions to the hidden structures between them.

**Graph Analytics · QUBO Optimization · Quantum-Aware AML**

</div>
