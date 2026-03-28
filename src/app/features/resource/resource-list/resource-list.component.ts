import { Component, ElementRef, OnInit } from '@angular/core';
import { Resource, ResourceService } from '../resource.service';
import { MaintenanceLog, MaintenanceLogService } from '../../maintenance-log/maintenance-log.service';
@Component({
  selector: 'app-resource',
  templateUrl: './resource-list.component.html'
})
export class ResourceListComponent implements OnInit {

  resources: Resource[] = [];
  showForm = false;
  selectedResource: Resource | null = null;




maintenanceLogs: { [key: number]: MaintenanceLog[] } = {};  // bien initialisé






showMaintenanceListModal = false;  // Pour le modal de liste des maintenances
selectedResourceForMaintenance: Resource | null = null;  // Ressource sélectionnée
maintenances: MaintenanceLog[] = [];  













// Au début du component
selectedMaintenance: MaintenanceLog = {
  id: 0,
  typeIntervention: '',
  description: '',
  date: new Date().toISOString(),
  ressourceId: 0
};










  newResource: Resource = {
    id: 0,
    nom: '',
    type: '',
    etat: '',
    valeur: 0,
    dureeVieEstimee: 0,
    imageUrl: ''
  };

  selectedFile: File | null = null;

  // 🔹 stocker les erreurs
  errors: any = {};









  constructor(public resourceService: ResourceService,   private maintenanceService: MaintenanceLogService
) {}

  ngOnInit(): void {
    this.loadResources();
  }

  // Ajoutez cette méthode pour tester l'affichage d'une image
testImageUrl(url: string) {
  console.log('Test URL:', url);
  console.log('URL complète:', this.resourceService.getImageUrl(url));
  return this.resourceService.getImageUrl(url);
}
 loadResources() {
  this.resourceService.getAll().subscribe(data => {
    this.resources = data;
    
    // 🔍 AJOUTEZ CES LOGS POUR VOIR LES URLs DES IMAGES
    console.log('=== RESSOURCES CHARGÉES ===');
    this.resources.forEach(r => {
      console.log(`Ressource ID ${r.id}: ${r.nom}`);
      console.log(`  - Image URL brute: "${r.imageUrl}"`);
    });
    
    // Chargez les maintenances pour chaque ressource
    this.resources.forEach(resource => {
      this.loadMaintenance(resource.id!);
    });
  });
}

  delete(id: number) {
    this.resourceService.delete(id).subscribe(() => this.loadResources());
  }

  filePreview: string | ArrayBuffer | null = null;

onFileSelected(event: any) {
  this.selectedFile = event.target.files[0];

  if (this.selectedFile) {
    const reader = new FileReader();
    reader.onload = e => this.filePreview = reader.result;
    reader.readAsDataURL(this.selectedFile);
  }
}






editResource(resource: Resource) {
  this.selectedResource = { ...resource }; // cloner pour édition
}

deleteResource(id: number) {
  if(confirm("Voulez-vous vraiment supprimer cette ressource ?")) {
    this.resourceService.delete(id).subscribe({
      next: () => this.loadResources(),
      error: err => console.error(err)
    });
  }
}

onUpdated(updatedResource: Resource) {
  this.selectedResource = null;
  this.loadResources();
}


  // 🔹 validation formulaire
  validateForm(): boolean {
    this.errors = {};

    if (!this.newResource.nom || this.newResource.nom.trim().length < 3) {
      this.errors.nom = 'Le nom doit contenir au moins 3 caractères.';
    }
    if (!this.newResource.type || this.newResource.type.trim().length === 0) {
      this.errors.type = 'Le type est requis.';
    }
    if (!this.newResource.etat || this.newResource.etat.trim().length === 0) {
      this.errors.etat = 'L’état est requis.';
    }
    if (this.newResource.valeur <= 0) {
      this.errors.valeur = 'La valeur doit être supérieure à 0.';
    }
    if (this.newResource.dureeVieEstimee <= 0) {
      this.errors.dureeVieEstimee = 'La durée de vie doit être supérieure à 0.';
    }
    if (!this.selectedFile) {
      this.errors.imageUrl = 'Veuillez sélectionner une image.';
    }

    return Object.keys(this.errors).length === 0;
  }

  addResource() {
    if (!this.validateForm()) {
      return;
    }

    // 🔹 Upload de l'image
    const formData = new FormData();
    formData.append('file', this.selectedFile!);

    this.resourceService.uploadImage(formData).subscribe({
      next: (fileUrl: string) => {
        this.newResource.imageUrl = fileUrl;

        this.resourceService.create(this.newResource).subscribe({
          next: () => {
            alert('Ressource ajoutée !');
            this.showForm = false;
            this.loadResources();
            this.resetForm();
          },
          error: (err) => {
            console.error('Erreur lors de la création de la ressource :', err);
            alert('Erreur lors de la création de la ressource.');
          }
        });
      },
      error: (err) => {
        console.error('Erreur lors de l’upload de l’image :', err);
        alert('Erreur lors de l’upload de l’image.');
      }
    });
  }

  resetForm() {
    this.newResource = { id: 0, nom: '', type: '', etat: '', valeur: 0, dureeVieEstimee: 0, imageUrl: '' };
    this.selectedFile = null;
    this.errors = {};
  }

updateResource() {
  if (!this.selectedResource) return;

  // 🔹 Validation avant mise à jour
  if (!this.validateUpdateForm()) {
    return;
  }

  const resourceToUpdate = { ...this.selectedResource };

  if (this.selectedFile) {
    const formData = new FormData();
    formData.append('file', this.selectedFile);

    this.resourceService.uploadImage(formData).subscribe({
      next: fileUrl => {
        resourceToUpdate.imageUrl = fileUrl;
        this.saveUpdate(resourceToUpdate);
      },
      error: err => alert('Erreur lors de l’upload de l’image')
    });
  } else {
    this.saveUpdate(resourceToUpdate);
  }
}

saveUpdate(resource: Resource) {
  this.resourceService.update(resource.id!, resource).subscribe({
    next: res => {
      alert('Ressource mise à jour !');
      this.selectedResource = null;
      this.selectedFile = null; // 🔹 important pour réinitialiser le fichier
      this.loadResources();
    },
    error: err => alert('Erreur lors de la mise à jour')
  });
}

validateUpdateForm(): boolean {
  this.errors = {};

  if (!this.selectedResource!.nom || this.selectedResource!.nom.trim().length < 3) {
    this.errors.nom = 'Le nom doit contenir au moins 3 caractères.';
  }
  if (!this.selectedResource!.type || this.selectedResource!.type.trim().length === 0) {
    this.errors.type = 'Le type est requis.';
  }
  if (!this.selectedResource!.etat || this.selectedResource!.etat.trim().length === 0) {
    this.errors.etat = 'L’état est requis.';
  }
  if (this.selectedResource!.valeur <= 0) {
    this.errors.valeur = 'La valeur doit être supérieure à 0.';
  }
  if (this.selectedResource!.dureeVieEstimee <= 0) {
    this.errors.dureeVieEstimee = 'La durée de vie doit être supérieure à 0.';
  }

  return Object.keys(this.errors).length === 0;
}
// Ajout de cette méthode pour ouvrir le modal d'ajout
openAddResourceModal() {
  this.selectedResource = {
    id: 0,
    nom: '',
    type: '',
    etat: '',
    valeur: 0,
    dureeVieEstimee: 1,
    imageUrl: ''
  };
  this.selectedFile = null;
  this.filePreview = null;
  this.errors = {};
}

// Méthode pour gérer l'ajout ou la mise à jour depuis le même formulaire
// Méthode pour gérer l'ajout ou la mise à jour depuis le même formulaire
submitResource() {
  if (!this.selectedResource) return;

  if (!this.validateFormForModal()) return;

  // 🔍 CAS 1: MODIFICATION (id existe et n'est pas 0)
  if (this.selectedResource.id !== 0) {
    const resourceToUpdate = { ...this.selectedResource };

    // Vérifier si une nouvelle image a été sélectionnée
    if (this.selectedFile) {
      // Cas 1.1: Modification AVEC nouvelle image
      const formData = new FormData();
      formData.append('file', this.selectedFile);

      this.resourceService.uploadImage(formData).subscribe({
        next: (fileUrl: string) => {
          // Mettre à jour l'URL de l'image
          resourceToUpdate.imageUrl = fileUrl;
          
          // Mettre à jour la ressource avec la nouvelle image
          this.resourceService.update(resourceToUpdate.id!, resourceToUpdate).subscribe({
            next: () => {
              alert('Ressource mise à jour avec succès !');
              this.resetModal();
              this.loadResources();
            },
            error: (err) => {
              console.error('Erreur lors de la mise à jour :', err);
              alert('Erreur lors de la mise à jour.');
            }
          });
        },
        error: (err) => {
          console.error('Erreur lors de l\'upload de l\'image :', err);
          alert('Erreur lors de l\'upload de la nouvelle image.');
        }
      });
    } else {
      // Cas 1.2: Modification SANS changer l'image (garder l'image existante)
      this.resourceService.update(resourceToUpdate.id!, resourceToUpdate).subscribe({
        next: () => {
          alert('Ressource mise à jour avec succès !');
          this.resetModal();
          this.loadResources();
        },
        error: (err) => {
          console.error('Erreur lors de la mise à jour :', err);
          alert('Erreur lors de la mise à jour.');
        }
      });
    }
  } 
  // 🔍 CAS 2: AJOUT (id === 0) - L'image est OBLIGATOIRE
  else {
    // Vérifier qu'une image a bien été sélectionnée
    if (!this.selectedFile) {
      this.errors.imageUrl = 'Veuillez sélectionner une image.';
      return;
    }

    const formData = new FormData();
    formData.append('nom', this.selectedResource!.nom);
    formData.append('type', this.selectedResource!.type);
    formData.append('etat', this.selectedResource!.etat);
    formData.append('valeur', this.selectedResource!.valeur.toString());
    formData.append('dureeVieEstimee', this.selectedResource!.dureeVieEstimee.toString());
    formData.append('file', this.selectedFile);

    this.resourceService.createWithImage(formData).subscribe({
      next: () => {
        alert('Ressource ajoutée avec succès !');
        this.resetModal();
        this.loadResources();
      },


      
      error: (err) => {
        console.error('ERREUR BACKEND :', err);
        alert('Erreur lors de la création.');
      }
    });
  }
}
// 🔹 Validation pour le modal (ajout ou édition)
// 🔹 Validation pour le modal (ajout ou édition)
validateFormForModal(): boolean {
  this.errors = {};

  if (!this.selectedResource!.nom || this.selectedResource!.nom.trim().length < 3) {
    this.errors.nom = 'Le nom doit contenir au moins 3 caractères.';
  }
  if (!this.selectedResource!.type || this.selectedResource!.type.trim().length === 0) {
    this.errors.type = 'Le type est requis.';
  }
  if (!this.selectedResource!.etat || this.selectedResource!.etat.trim().length === 0) {
    this.errors.etat = 'L’état est requis.';
  }
  if (this.selectedResource!.valeur <= 0) {
    this.errors.valeur = 'La valeur doit être supérieure à 0.';
  }
  if (this.selectedResource!.dureeVieEstimee <= 0) {
    this.errors.dureeVieEstimee = 'La durée de vie doit être supérieure à 0.';
  }

  // 🔹 Image obligatoire UNIQUEMENT pour l'ajout (id === 0)
  if (this.selectedResource!.id === 0 && !this.selectedFile) {
    this.errors.imageUrl = 'Veuillez sélectionner une image.';
  }

  return Object.keys(this.errors).length === 0;
}

// 🔹 réinitialiser modal après ajout ou édition
resetModal() {
  this.selectedResource = null;
  this.selectedFile = null;
  this.filePreview = null;
  this.errors = {};
}



































loadMaintenance(resourceId: number) {
  console.log('Chargement des maintenances pour la ressource:', resourceId);
  this.maintenanceService.getByResource(resourceId).subscribe({
    next: (logs) => {
      console.log('Maintenances reçues:', logs);
      this.maintenanceLogs[resourceId] = logs;
      
      // Si c'est la ressource actuellement sélectionnée dans le modal
      if (this.selectedResourceForMaintenance && this.selectedResourceForMaintenance.id === resourceId) {
        this.maintenances = logs;
      }
    },
    error: (err) => {
      console.error('Erreur lors du chargement des maintenances :', err);
      this.maintenanceLogs[resourceId] = [];
    }
  });
}












selectedResourceId: number | null = null;
showMaintenanceForm = false;




// 🔹 Ajouter une maintenance
openAddMaintenanceModal(resourceId: number) {
  console.log('🔧 Ouverture modal pour ressource ID:', resourceId);
  this.selectedResourceId = resourceId;
  this.selectedMaintenance = {
    id: 0,
    typeIntervention: '',
    description: '',
    date: new Date().toISOString().slice(0, 16), // Format pour datetime-local
    ressourceId: resourceId  // 🔑 C'est CRUCIAL !
  };
  console.log('📝 Maintenance initialisée avec resourceId:', this.selectedMaintenance.ressourceId);
  this.showMaintenanceForm = true;
}
onAddMaintenance(resourceId: number, event: Event) {
  event.stopPropagation();
  this.openAddMaintenanceModal(resourceId);
}




// 🔹 Éditer une maintenance
editMaintenance(resourceId: number, log: MaintenanceLog) {
  this.selectedResourceId = resourceId;
  this.selectedMaintenance = { ...log }; // cloner pour édition
  this.showMaintenanceForm = true;
}


onEditMaintenance(resourceId: number, log: MaintenanceLog, event: Event) {
  event.stopPropagation();  // empêche le clic de se propager aux éléments parents
  this.editMaintenance(resourceId, log); // appelle la vraie fonction
}

// 🔹 Supprimer une maintenance
deleteMaintenance(resourceId: number, logId: number) {
  if (confirm('Voulez-vous vraiment supprimer cette maintenance ?')) {
    this.maintenanceService.delete(logId).subscribe({
      next: () => this.loadMaintenance(resourceId),
      error: err => console.error(err)
    });
  }
}



onDeleteMaintenance(resourceId: number, logId: number, event: Event) {
  event.stopPropagation();
  this.deleteMaintenance(resourceId, logId);
}

// 🔹 Sauvegarder (ajouter ou mettre à jour) une maintenance
// 🔹 Sauvegarder (ajouter ou mettre à jour) une maintenance
saveMaintenance() {
  if (!this.selectedMaintenance || !this.selectedResourceId) return;
if (!this.validateMaintenanceForm()) {
    console.log('❌ Erreurs de validation:', this.maintenanceErrors);
    return;
  }
  if (this.selectedMaintenance.id === 0) {
    // 🔑 IMPORTANT: S'assurer que le resourceId est bien défini
    this.selectedMaintenance.ressourceId = this.selectedResourceId;
    console.log('📝 Envoi création avec resourceId:', this.selectedMaintenance.ressourceId);
    console.log('📝 Maintenance complète:', this.selectedMaintenance);
    
    this.maintenanceService.create(this.selectedMaintenance).subscribe({
      next: (newMaintenance) => {
        console.log('✅ Maintenance créée:', newMaintenance);
        this.showMaintenanceForm = false;
        this.loadMaintenance(this.selectedResourceId!);
        
        if (this.showMaintenanceListModal && this.selectedResourceForMaintenance) {
          this.loadMaintenancesForResource(this.selectedResourceForMaintenance.id!);
        }
        
        alert('Maintenance ajoutée avec succès !');
      },
      error: (err) => {
        console.error('❌ Erreur création maintenance:', err);
        alert('Erreur lors de l\'ajout');
      }
    });
  } else {
    // Modification
    this.maintenanceService.update(this.selectedMaintenance.id, this.selectedMaintenance).subscribe({
      next: (updated) => {
        console.log('✅ Maintenance modifiée:', updated);
        this.showMaintenanceForm = false;
        this.loadMaintenance(this.selectedResourceId!);
        
        if (this.showMaintenanceListModal && this.selectedResourceForMaintenance) {
          this.loadMaintenancesForResource(this.selectedResourceForMaintenance.id!);
        }
        
        alert('Maintenance modifiée avec succès !');
      },
      error: (err) => {
        console.error('❌ Erreur modification:', err);
        alert('Erreur lors de la modification');
      }
    });
  }
}







































// ========== MÉTHODES POUR LA LISTE DES MAINTENANCES ==========

// Ouvrir le modal de liste des maintenances
openMaintenancesList(resource: Resource, event: Event) {
  event.stopPropagation();  // Empêche l'ouverture du modal de modification
  this.selectedResourceForMaintenance = resource;
  this.loadMaintenancesForResource(resource.id!);
  this.showMaintenanceListModal = true;
}

// Charger les maintenances pour une ressource
loadMaintenancesForResource(resourceId: number) {
  this.maintenanceService.getByResource(resourceId).subscribe({
    next: (logs) => {
      this.maintenances = logs;
      // Mettre à jour aussi maintenanceLogs pour le badge
      this.maintenanceLogs[resourceId] = logs;
    },
    error: (err) => {
      console.error('Erreur chargement maintenances:', err);
      this.maintenances = [];
    }
  });
}

// Fermer le modal de liste
closeMaintenanceListModal() {
  this.showMaintenanceListModal = false;
  this.selectedResourceForMaintenance = null;
  this.maintenances = [];
}

// Ouvrir le formulaire d'ajout depuis la liste
openAddMaintenanceFromList() {
  if (this.selectedResourceForMaintenance) {
    this.openAddMaintenanceModal(this.selectedResourceForMaintenance.id!);
  }
}

// Ouvrir le formulaire de modification depuis la liste
editMaintenanceFromList(maintenance: MaintenanceLog, event: Event) {
  event.stopPropagation();
  if (this.selectedResourceForMaintenance) {
    this.editMaintenance(this.selectedResourceForMaintenance.id!, maintenance);
  }
}

// Supprimer une maintenance depuis la liste
deleteMaintenanceFromList(maintenanceId: number, event: Event) {
  event.stopPropagation();
  if (confirm('Voulez-vous vraiment supprimer cette maintenance ?')) {
    this.maintenanceService.delete(maintenanceId).subscribe({
      next: () => {
        if (this.selectedResourceForMaintenance) {
          this.loadMaintenancesForResource(this.selectedResourceForMaintenance.id!);
        }
        alert('Maintenance supprimée avec succès !');
      },
      error: err => console.error('Erreur suppression:', err)
    });
  }
}

// Rafraîchir la liste après ajout/modification
refreshMaintenancesList() {
  if (this.selectedResourceForMaintenance) {
    console.log('Rafraîchissement de la liste pour:', this.selectedResourceForMaintenance.nom);
    this.loadMaintenancesForResource(this.selectedResourceForMaintenance.id!);
  }
}










// Ajoutez cette variable pour les erreurs
maintenanceErrors: any = {};

// Méthode de validation pour le formulaire de maintenance
validateMaintenanceForm(): boolean {
  this.maintenanceErrors = {};
  
  // Vérifier le type d'intervention
  if (!this.selectedMaintenance.typeIntervention || this.selectedMaintenance.typeIntervention.trim() === '') {
    this.maintenanceErrors.typeIntervention = 'Le type d\'intervention est requis';
  }
  
  // Vérifier la description
  if (!this.selectedMaintenance.description || this.selectedMaintenance.description.trim() === '') {
    this.maintenanceErrors.description = 'La description est requise';
  } else if (this.selectedMaintenance.description.trim().length < 5) {
    this.maintenanceErrors.description = 'La description doit contenir au moins 5 caractères';
  } else if (this.selectedMaintenance.description.trim().length > 500) {
    this.maintenanceErrors.description = 'La description ne doit pas dépasser 500 caractères';
  }
  
  // Vérifier la date
  if (!this.selectedMaintenance.date) {
    this.maintenanceErrors.date = 'La date est requise';
  } else {
    const selectedDate = new Date(this.selectedMaintenance.date);
    const now = new Date();
    if (selectedDate > now) {
      this.maintenanceErrors.date = 'La date ne peut pas être dans le futur';
    }
  }
  
  return Object.keys(this.maintenanceErrors).length === 0;
}




resetMaintenanceForm() {
  this.selectedMaintenance = {
    id: 0,
    typeIntervention: '',
    description: '',
    date: new Date().toISOString().slice(0, 16),
    ressourceId: 0
  };
  this.maintenanceErrors = {};
  this.showMaintenanceForm = false;
}



// Méthode pour fermer le modal de maintenance
closeMaintenanceModal() {
  this.showMaintenanceForm = false;
  this.maintenanceErrors = {};
}


































}


