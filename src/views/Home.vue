<template>
  <div class="container mt-5">
    <div class="row align-items-center">
      <div class="col-md-6 mb-4 mb-md-0">
        <h1 class="display-4 fw-bold">Bienvenue sur notre plateforme</h1>
        <p class="lead mt-3">
          Cette plateforme est dédiée à l’analyse, au test et à la validation des solutions Odoo avec des outils d’intégration continue modernes.
        </p>
        <p>
          Lancez des audits automatisés, détectez les vulnérabilités, et garantissez la qualité de vos modules Odoo.
        </p>
        <p>
          Commencez dès maintenant et découvrez la puissance de notre solution DevOps pour Odoo.
        </p>

        <div class="d-flex flex-column flex-sm-row gap-3 mt-5">
          <button class="custom-btn primary-btn" @click="goToRepo">
            <i class="bi bi-github me-2"></i> Lancer avec GitHub
          </button>
          <button class="custom-btn secondary-btn" @click="goToManualTest">
            <i class="bi bi-link-45deg me-2"></i> Tester sans GitHub
          </button>
        </div>

        <div class="mt-5 pt-4">
          <h3>Pour quoi cette plateforme ? </h3>
          <ul class="list-unstyled mt-3">
            <li><i class="bi bi-check-circle-fill text-success me-2"></i> Détection des vulnérabilités de votre code Odoo.</li>
            <li><i class="bi bi-check-circle-fill text-success me-2"></i> Intégration facile avec GitHub pour un flux de travail simplifié.</li>
            <li><i class="bi bi-check-circle-fill text-success me-2"></i> Automatisation des tests et analyses pour garantir la qualité du code.</li>
            <li><i class="bi bi-check-circle-fill text-success me-2"></i> Suivi et gestion des rapports de tests en temps réel.</li>
            <li><i class="bi bi-check-circle-fill text-success me-2"></i> Mise en place d'une intégration continue pour un déploiement fluide.</li>
          </ul>
        </div>
      </div>

      <div class="col-md-6 text-center">
        <img :src="imagePath"  alt="illustration Odoo testing" />
      </div>
    </div>
  </div>
</template>

<script>
import devTeamImg from '@/assets/images/testy.png'

export default {
  name: "Home",
  data() {
    return {
      imagePath: devTeamImg
    }
  },
  methods: {
    goToManualTest() {
      this.$router.push('/manual_test')
    },
    goToRepo() {
      this.$router.push('/repos')
    }
  }
}
</script>

<style scoped>
.custom-btn {
  padding: 14px 24px;
  font-size: 1.1rem;
  border-radius: 12px;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
  box-shadow: 0 4px 12px rgba(0,0,0,0.1);
}

.primary-btn {
  background: linear-gradient(to right, #be79df, #1b6ad1);
  color: white;
  border: none;
}

.primary-btn:hover {
  background: linear-gradient(to right, #a75ad4, #386eb4);
  transform: translateY(-2px);
}


.secondary-btn {
  background-color: #f8f9fa;
  color: #333;
  border: 2px solid #ced4da;
}

.secondary-btn:hover {
  background-color: #e2e6ea;
  transform: translateY(-2px);
}

p {
  color: #555;
  margin-bottom: 0.8rem;
}

ul {
  padding-left: 1.5rem;
}

ul li {
  font-size: 1.1rem;
}

h3 {
  color: #262729;
  font-weight: 700;
}
</style>
