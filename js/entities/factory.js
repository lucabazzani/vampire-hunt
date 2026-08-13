window.VH = window.VH || {};

VH.EntityFactory = {
  create(type, config) {
    switch (type) {
      case "thrall":
        return new VH.Thrall(config);
      case "wing":
        return new VH.NightWing(config);
      case "cultist":
        return new VH.BloodCultist(config);
      case "stalker":
        return new VH.ShadowStalker(config);
      case "squire":
        return new VH.GuardianSquire(config);
      case "malakor":
        return new VH.LordMalakor(config);
      default:
        console.warn("EntityFactory: Tipo de enemigo no reconocido:", type);
        return null;
    }
  },
};
