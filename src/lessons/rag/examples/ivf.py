import numpy as np


def build_ivf(points, clusters, rounds=12):
    """k-means: assign every point to its nearest centre, move the centres, repeat."""
    centres = points[:: len(points) // clusters][:clusters].copy()
    for _ in range(rounds):
        owner = np.linalg.norm(points[:, None] - centres, axis=2).argmin(axis=1)
        for c in range(clusters):
            if (owner == c).any():
                centres[c] = points[owner == c].mean(axis=0)
    owner = np.linalg.norm(points[:, None] - centres, axis=2).argmin(axis=1)
    return centres, [np.flatnonzero(owner == c) for c in range(clusters)]


def search_ivf(query, points, centres, lists, probes, k):
    """Compare the query only with points in the nearest clusters."""
    probed = np.linalg.norm(centres - query, axis=1).argsort()[:probes]
    scanned = np.concatenate([lists[c] for c in probed])
    order = np.linalg.norm(points[scanned] - query, axis=1).argsort()
    return scanned[order[:k]]
