# EvidenceLab writer and lineage checks

EvidenceLab M1 supplies a single-writer store, batches, checkpoints and exports. Capture needs its own source-event identity because object IDs are derived from canonical object bytes, including times and content. Integrity verification and a domain comparison of evaluated and deployed digests answer different questions.

EvidenceLab references: [roadmap](../../../../docs/roadmap.md) and [store/0](../../../../spec/store-0.md).
