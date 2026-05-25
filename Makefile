ANSIBLE_DIR := ansible
INVENTORY   := $(ANSIBLE_DIR)/inventory.yml
PLAYBOOK    := $(ANSIBLE_DIR)/playbook.yml

.PHONY: help deploy deploy-v key

help: ## Afficher cette aide
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | \
		awk 'BEGIN {FS = ":.*?## "}; {printf "  \033[36m%-12s\033[0m %s\n", $$1, $$2}'

key: ## Générer la clé SSH de déploiement (sans lancer le déploiement)
	@mkdir -p $(ANSIBLE_DIR)/.ssh
	@ssh-keygen -t ed25519 \
		-f $(ANSIBLE_DIR)/.ssh/media_service_deploy \
		-C "media-service@deploy" -N "" 2>/dev/null || true
	@echo ""
	@echo "Clé publique (à ajouter sur le VPS) :"
	@cat $(ANSIBLE_DIR)/.ssh/media_service_deploy.pub
	@echo ""
	@echo "Commande pour copier la clé sur le VPS :"
	@echo "  ssh-copy-id -i $(ANSIBLE_DIR)/.ssh/media_service_deploy.pub -p 8022 root@193.168.145.162"

deploy: ## Déployer sur le VPS
	ansible-playbook -i $(INVENTORY) $(PLAYBOOK)

deploy-v: ## Déployer avec sortie verbose
	ansible-playbook -i $(INVENTORY) $(PLAYBOOK) -v
