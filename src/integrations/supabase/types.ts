export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      abonnements: {
        Row: {
          adresse_facturation: Json | null
          cancel_at_period_end: boolean
          carte_brand: string | null
          carte_last4: string | null
          created_at: string
          debut_le: string
          derniere_facture_id: string | null
          fin_essai_le: string | null
          fin_periode_le: string | null
          formule: Database["public"]["Enums"]["formule_abonnement"]
          id: string
          montant_cents: number | null
          nb_echecs_paiement: number | null
          periodicite: Database["public"]["Enums"]["periodicite_abonnement"]
          plan: Database["public"]["Enums"]["plan_abonnement"]
          plan_pending: Database["public"]["Enums"]["plan_abonnement"] | null
          plan_pending_le: string | null
          premier_echec_le: string | null
          prestataire_id: string
          promo_active: boolean
          promo_fin_le: string | null
          rappel_impaye_envoye_le: string | null
          resilie_le: string | null
          statut: Database["public"]["Enums"]["statut_abonnement"]
          stripe_customer_id: string | null
          stripe_payment_method_id: string | null
          stripe_promo_schedule_id: string | null
          stripe_schedule_id: string | null
          stripe_subscription_id: string | null
          suspendu_pour_impaye_le: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          adresse_facturation?: Json | null
          cancel_at_period_end?: boolean
          carte_brand?: string | null
          carte_last4?: string | null
          created_at?: string
          debut_le?: string
          derniere_facture_id?: string | null
          fin_essai_le?: string | null
          fin_periode_le?: string | null
          formule?: Database["public"]["Enums"]["formule_abonnement"]
          id?: string
          montant_cents?: number | null
          nb_echecs_paiement?: number | null
          periodicite?: Database["public"]["Enums"]["periodicite_abonnement"]
          plan?: Database["public"]["Enums"]["plan_abonnement"]
          plan_pending?: Database["public"]["Enums"]["plan_abonnement"] | null
          plan_pending_le?: string | null
          premier_echec_le?: string | null
          prestataire_id: string
          promo_active?: boolean
          promo_fin_le?: string | null
          rappel_impaye_envoye_le?: string | null
          resilie_le?: string | null
          statut?: Database["public"]["Enums"]["statut_abonnement"]
          stripe_customer_id?: string | null
          stripe_payment_method_id?: string | null
          stripe_promo_schedule_id?: string | null
          stripe_schedule_id?: string | null
          stripe_subscription_id?: string | null
          suspendu_pour_impaye_le?: string | null
          updated_at?: string
        }
        Update: {
          adresse_facturation?: Json | null
          cancel_at_period_end?: boolean
          carte_brand?: string | null
          carte_last4?: string | null
          created_at?: string
          debut_le?: string
          derniere_facture_id?: string | null
          fin_essai_le?: string | null
          fin_periode_le?: string | null
          formule?: Database["public"]["Enums"]["formule_abonnement"]
          id?: string
          montant_cents?: number | null
          nb_echecs_paiement?: number | null
          periodicite?: Database["public"]["Enums"]["periodicite_abonnement"]
          plan?: Database["public"]["Enums"]["plan_abonnement"]
          plan_pending?: Database["public"]["Enums"]["plan_abonnement"] | null
          plan_pending_le?: string | null
          premier_echec_le?: string | null
          prestataire_id?: string
          promo_active?: boolean
          promo_fin_le?: string | null
          rappel_impaye_envoye_le?: string | null
          resilie_le?: string | null
          statut?: Database["public"]["Enums"]["statut_abonnement"]
          stripe_customer_id?: string | null
          stripe_payment_method_id?: string | null
          stripe_promo_schedule_id?: string | null
          stripe_schedule_id?: string | null
          stripe_subscription_id?: string | null
          suspendu_pour_impaye_le?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "abonnements_prestataire_id_fkey"
            columns: ["prestataire_id"]
            isOneToOne: false
            referencedRelation: "prestataires"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "abonnements_prestataire_id_fkey"
            columns: ["prestataire_id"]
            isOneToOne: false
            referencedRelation: "prestataires_public"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "abonnements_prestataire_id_fkey"
            columns: ["prestataire_id"]
            isOneToOne: false
            referencedRelation: "prestataires_public_all"
            referencedColumns: ["id"]
          },
        ]
      }
      articles_blog: {
        Row: {
          articles_lies: string[]
          auteur: string | null
          auteur_id: string | null
          balise_canonique: string | null
          builder_io_content_id: string | null
          categorie_blog: string | null
          categorie_liee_slug: string | null
          contenu: string | null
          created_at: string
          est_publie: boolean | null
          extrait: string | null
          faq: NonNullable<Json>
          id: string
          image_couverture_url: string | null
          inclure_sitemap: boolean
          legende_image: string | null
          meta_description: string | null
          meta_title: string | null
          noindex: boolean
          og_image_url: string | null
          prestataires_lies: string[]
          publie_le: string | null
          regions_liees: string[]
          slug: string
          tags: string[] | null
          temps_lecture: number | null
          titre: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          articles_lies?: string[]
          auteur?: string | null
          auteur_id?: string | null
          balise_canonique?: string | null
          builder_io_content_id?: string | null
          categorie_blog?: string | null
          categorie_liee_slug?: string | null
          contenu?: string | null
          created_at?: string
          est_publie?: boolean | null
          extrait?: string | null
          faq?: NonNullable<Json>
          id?: string
          image_couverture_url?: string | null
          inclure_sitemap?: boolean
          legende_image?: string | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean
          og_image_url?: string | null
          prestataires_lies?: string[]
          publie_le?: string | null
          regions_liees?: string[]
          slug: string
          tags?: string[] | null
          temps_lecture?: number | null
          titre: string
          updated_at?: string
        }
        Update: {
          articles_lies?: string[]
          auteur?: string | null
          auteur_id?: string | null
          balise_canonique?: string | null
          builder_io_content_id?: string | null
          categorie_blog?: string | null
          categorie_liee_slug?: string | null
          contenu?: string | null
          created_at?: string
          est_publie?: boolean | null
          extrait?: string | null
          faq?: NonNullable<Json>
          id?: string
          image_couverture_url?: string | null
          inclure_sitemap?: boolean
          legende_image?: string | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean
          og_image_url?: string | null
          prestataires_lies?: string[]
          publie_le?: string | null
          regions_liees?: string[]
          slug?: string
          tags?: string[] | null
          temps_lecture?: number | null
          titre?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "articles_blog_auteur_id_fkey"
            columns: ["auteur_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "articles_blog_auteur_id_fkey"
            columns: ["auteur_id"]
            isOneToOne: false
            referencedRelation: "profiles_public"
            referencedColumns: ["id"]
          },
        ]
      }
      avis: {
        Row: {
          client_id: string | null
          commentaire: string
          contact_id: string | null
          created_at: string
          demande_id: string | null
          id: string
          note_flexibilite: number
          note_globale: number
          note_professionnalisme: number
          note_qualite_presta: number
          note_rapport_qualite_prix: number
          prestataire_id: string
          reponse_prestataire: string | null
          statut: Database["public"]["Enums"]["statut_avis"]
          titre: string | null
        }
        ComputedFields: never
        Insert: {
          client_id?: string | null
          commentaire: string
          contact_id?: string | null
          created_at?: string
          demande_id?: string | null
          id?: string
          note_flexibilite: number
          note_globale: number
          note_professionnalisme: number
          note_qualite_presta: number
          note_rapport_qualite_prix: number
          prestataire_id: string
          reponse_prestataire?: string | null
          statut?: Database["public"]["Enums"]["statut_avis"]
          titre?: string | null
        }
        Update: {
          client_id?: string | null
          commentaire?: string
          contact_id?: string | null
          created_at?: string
          demande_id?: string | null
          id?: string
          note_flexibilite?: number
          note_globale?: number
          note_professionnalisme?: number
          note_qualite_presta?: number
          note_rapport_qualite_prix?: number
          prestataire_id?: string
          reponse_prestataire?: string | null
          statut?: Database["public"]["Enums"]["statut_avis"]
          titre?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "avis_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "avis_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "profiles_public"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "avis_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts_anonymes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "avis_demande_id_fkey"
            columns: ["demande_id"]
            isOneToOne: false
            referencedRelation: "demandes_devis"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "avis_prestataire_id_fkey"
            columns: ["prestataire_id"]
            isOneToOne: false
            referencedRelation: "prestataires"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "avis_prestataire_id_fkey"
            columns: ["prestataire_id"]
            isOneToOne: false
            referencedRelation: "prestataires_public"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "avis_prestataire_id_fkey"
            columns: ["prestataire_id"]
            isOneToOne: false
            referencedRelation: "prestataires_public_all"
            referencedColumns: ["id"]
          },
        ]
      }
      backup_charte_promo_20261208: {
        Row: {
          abonnement_id: string | null
          abonnement_updated_at: string | null
          charte_exemptee_jusqua: string | null
          charte_signee_le: string | null
          compte_active_le: string | null
          fin_essai_le: string | null
          magic_link_envoye_le: string | null
          origine: Database["public"]["Enums"]["origine_prestataire"] | null
          prestataire_id: string
          prestataire_updated_at: string | null
          sauvegarde_le: string | null
          statut: Database["public"]["Enums"]["statut_prestataire"] | null
          statut_abonnement:
            | Database["public"]["Enums"]["statut_abonnement"]
            | null
        }
        ComputedFields: never
        Insert: {
          abonnement_id?: string | null
          abonnement_updated_at?: string | null
          charte_exemptee_jusqua?: string | null
          charte_signee_le?: string | null
          compte_active_le?: string | null
          fin_essai_le?: string | null
          magic_link_envoye_le?: string | null
          origine?: Database["public"]["Enums"]["origine_prestataire"] | null
          prestataire_id: string
          prestataire_updated_at?: string | null
          sauvegarde_le?: string | null
          statut?: Database["public"]["Enums"]["statut_prestataire"] | null
          statut_abonnement?:
            | Database["public"]["Enums"]["statut_abonnement"]
            | null
        }
        Update: {
          abonnement_id?: string | null
          abonnement_updated_at?: string | null
          charte_exemptee_jusqua?: string | null
          charte_signee_le?: string | null
          compte_active_le?: string | null
          fin_essai_le?: string | null
          magic_link_envoye_le?: string | null
          origine?: Database["public"]["Enums"]["origine_prestataire"] | null
          prestataire_id?: string
          prestataire_updated_at?: string | null
          sauvegarde_le?: string | null
          statut?: Database["public"]["Enums"]["statut_prestataire"] | null
          statut_abonnement?:
            | Database["public"]["Enums"]["statut_abonnement"]
            | null
        }
        Relationships: []
      }
      backup_charte_promo_20261208_code: {
        Row: {
          definition: string
          nom: string
          sauvegarde_le: string
        }
        ComputedFields: never
        Insert: {
          definition: string
          nom: string
          sauvegarde_le?: string
        }
        Update: {
          definition?: string
          nom?: string
          sauvegarde_le?: string
        }
        Relationships: []
      }
      bibliotheque_polices: {
        Row: {
          actif: boolean
          categorie: string
          created_at: string
          fichier_ttf: string | null
          nom: string
          par_defaut: boolean
          usage: string
        }
        ComputedFields: never
        Insert: {
          actif?: boolean
          categorie: string
          created_at?: string
          fichier_ttf?: string | null
          nom: string
          par_defaut?: boolean
          usage: string
        }
        Update: {
          actif?: boolean
          categorie?: string
          created_at?: string
          fichier_ttf?: string | null
          nom?: string
          par_defaut?: boolean
          usage?: string
        }
        Relationships: []
      }
      boosts_visibilite: {
        Row: {
          capacite_max: number | null
          created_at: string
          debut_le: string
          emplacement: Database["public"]["Enums"]["emplacement_boost"]
          fin_le: string
          id: string
          montant_cents: number
          motif_admin: string | null
          pack: Database["public"]["Enums"]["pack_boost"]
          prestataire_id: string
          source: Database["public"]["Enums"]["source_boost"] | null
          statut: Database["public"]["Enums"]["statut_boost"]
          stripe_payment_intent_id: string | null
          zone: string | null
        }
        ComputedFields: never
        Insert: {
          capacite_max?: number | null
          created_at?: string
          debut_le: string
          emplacement: Database["public"]["Enums"]["emplacement_boost"]
          fin_le: string
          id?: string
          montant_cents: number
          motif_admin?: string | null
          pack: Database["public"]["Enums"]["pack_boost"]
          prestataire_id: string
          source?: Database["public"]["Enums"]["source_boost"] | null
          statut?: Database["public"]["Enums"]["statut_boost"]
          stripe_payment_intent_id?: string | null
          zone?: string | null
        }
        Update: {
          capacite_max?: number | null
          created_at?: string
          debut_le?: string
          emplacement?: Database["public"]["Enums"]["emplacement_boost"]
          fin_le?: string
          id?: string
          montant_cents?: number
          motif_admin?: string | null
          pack?: Database["public"]["Enums"]["pack_boost"]
          prestataire_id?: string
          source?: Database["public"]["Enums"]["source_boost"] | null
          statut?: Database["public"]["Enums"]["statut_boost"]
          stripe_payment_intent_id?: string | null
          zone?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "boosts_visibilite_prestataire_id_fkey"
            columns: ["prestataire_id"]
            isOneToOne: false
            referencedRelation: "prestataires"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "boosts_visibilite_prestataire_id_fkey"
            columns: ["prestataire_id"]
            isOneToOne: false
            referencedRelation: "prestataires_public"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "boosts_visibilite_prestataire_id_fkey"
            columns: ["prestataire_id"]
            isOneToOne: false
            referencedRelation: "prestataires_public_all"
            referencedColumns: ["id"]
          },
        ]
      }
      brevo_sync_log: {
        Row: {
          created_at: string
          demande_id: string | null
          dernier_motif: string | null
          dernier_status: number | null
          id: string
          kind: string
          prestataire_id: string | null
          statut: string
          tentatives: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          demande_id?: string | null
          dernier_motif?: string | null
          dernier_status?: number | null
          id?: string
          kind?: string
          prestataire_id?: string | null
          statut?: string
          tentatives?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          demande_id?: string | null
          dernier_motif?: string | null
          dernier_status?: number | null
          id?: string
          kind?: string
          prestataire_id?: string | null
          statut?: string
          tentatives?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "brevo_sync_log_demande_id_fkey"
            columns: ["demande_id"]
            isOneToOne: false
            referencedRelation: "demandes_devis"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "brevo_sync_log_prestataire_id_fkey"
            columns: ["prestataire_id"]
            isOneToOne: false
            referencedRelation: "prestataires"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "brevo_sync_log_prestataire_id_fkey"
            columns: ["prestataire_id"]
            isOneToOne: false
            referencedRelation: "prestataires_public"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "brevo_sync_log_prestataire_id_fkey"
            columns: ["prestataire_id"]
            isOneToOne: false
            referencedRelation: "prestataires_public_all"
            referencedColumns: ["id"]
          },
        ]
      }
      categories: {
        Row: {
          contenu_seo: string | null
          created_at: string
          description_seo: string | null
          est_active: boolean | null
          famille_id: string | null
          faq: NonNullable<Json>
          genre: string | null
          icone_url: string | null
          id: string
          meta_description: string | null
          meta_title: string | null
          nom: string
          nom_singulier: string | null
          ordre_affichage: number | null
          parent_id: string | null
          photo_url: string | null
          seo_body: string | null
          seo_intro: string | null
          slug: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          contenu_seo?: string | null
          created_at?: string
          description_seo?: string | null
          est_active?: boolean | null
          famille_id?: string | null
          faq?: NonNullable<Json>
          genre?: string | null
          icone_url?: string | null
          id?: string
          meta_description?: string | null
          meta_title?: string | null
          nom: string
          nom_singulier?: string | null
          ordre_affichage?: number | null
          parent_id?: string | null
          photo_url?: string | null
          seo_body?: string | null
          seo_intro?: string | null
          slug: string
          updated_at?: string
        }
        Update: {
          contenu_seo?: string | null
          created_at?: string
          description_seo?: string | null
          est_active?: boolean | null
          famille_id?: string | null
          faq?: NonNullable<Json>
          genre?: string | null
          icone_url?: string | null
          id?: string
          meta_description?: string | null
          meta_title?: string | null
          nom?: string
          nom_singulier?: string | null
          ordre_affichage?: number | null
          parent_id?: string | null
          photo_url?: string | null
          seo_body?: string | null
          seo_intro?: string | null
          slug?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "categories_famille_id_fkey"
            columns: ["famille_id"]
            isOneToOne: false
            referencedRelation: "categories_familles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "categories_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "categories_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "categories_compteurs"
            referencedColumns: ["id"]
          },
        ]
      }
      categories_familles: {
        Row: {
          cle: string
          created_at: string
          id: string
          libelle: string
          ordre_affichage: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          cle: string
          created_at?: string
          id?: string
          libelle: string
          ordre_affichage?: number
          updated_at?: string
        }
        Update: {
          cle?: string
          created_at?: string
          id?: string
          libelle?: string
          ordre_affichage?: number
          updated_at?: string
        }
        Relationships: []
      }
      champs_categories: {
        Row: {
          categorie_id: string | null
          cle: string
          condition_cle: string | null
          condition_valeur: string | null
          created_at: string
          filtrable: boolean
          filtre_rapide: boolean
          groupe: string | null
          id: string
          label: string
          obligatoire: boolean | null
          options_exclues_ia: string[]
          options_liste: string[] | null
          ordre_affichage: number | null
          type_champ: Database["public"]["Enums"]["type_champ"]
          updated_at: string
          usage_ia: boolean
          visible_public: boolean | null
        }
        ComputedFields: never
        Insert: {
          categorie_id?: string | null
          cle: string
          condition_cle?: string | null
          condition_valeur?: string | null
          created_at?: string
          filtrable?: boolean
          filtre_rapide?: boolean
          groupe?: string | null
          id?: string
          label: string
          obligatoire?: boolean | null
          options_exclues_ia?: string[]
          options_liste?: string[] | null
          ordre_affichage?: number | null
          type_champ?: Database["public"]["Enums"]["type_champ"]
          updated_at?: string
          usage_ia?: boolean
          visible_public?: boolean | null
        }
        Update: {
          categorie_id?: string | null
          cle?: string
          condition_cle?: string | null
          condition_valeur?: string | null
          created_at?: string
          filtrable?: boolean
          filtre_rapide?: boolean
          groupe?: string | null
          id?: string
          label?: string
          obligatoire?: boolean | null
          options_exclues_ia?: string[]
          options_liste?: string[] | null
          ordre_affichage?: number | null
          type_champ?: Database["public"]["Enums"]["type_champ"]
          updated_at?: string
          usage_ia?: boolean
          visible_public?: boolean | null
        }
        Relationships: [
          {
            foreignKeyName: "champs_categories_categorie_id_fkey"
            columns: ["categorie_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "champs_categories_categorie_id_fkey"
            columns: ["categorie_id"]
            isOneToOne: false
            referencedRelation: "categories_compteurs"
            referencedColumns: ["id"]
          },
        ]
      }
      chartes_mariage: {
        Row: {
          active: boolean
          created_at: string
          explication: string | null
          id: string
          idees: string[]
          logo_perso_url: string | null
          monogramme: Json | null
          mots_cles: string[]
          nom_style: string
          palette: NonNullable<Json>
          police_texte: string
          police_titre: string
          source: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          created_at?: string
          explication?: string | null
          id?: string
          idees?: string[]
          logo_perso_url?: string | null
          monogramme?: Json | null
          mots_cles?: string[]
          nom_style: string
          palette: NonNullable<Json>
          police_texte: string
          police_titre: string
          source?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          active?: boolean
          created_at?: string
          explication?: string | null
          id?: string
          idees?: string[]
          logo_perso_url?: string | null
          monogramme?: Json | null
          mots_cles?: string[]
          nom_style?: string
          palette?: NonNullable<Json>
          police_texte?: string
          police_titre?: string
          source?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "chartes_mariage_police_texte_fkey"
            columns: ["police_texte"]
            isOneToOne: false
            referencedRelation: "bibliotheque_polices"
            referencedColumns: ["nom"]
          },
          {
            foreignKeyName: "chartes_mariage_police_titre_fkey"
            columns: ["police_titre"]
            isOneToOne: false
            referencedRelation: "bibliotheque_polices"
            referencedColumns: ["nom"]
          },
          {
            foreignKeyName: "chartes_mariage_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "chartes_mariage_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles_public"
            referencedColumns: ["id"]
          },
        ]
      }
      chartes_versions: {
        Row: {
          archivee_le: string | null
          contenu_hash: string
          contenu_html: string
          created_at: string
          cree_par: string | null
          entree_en_vigueur_le: string
          id: string
          numero_version: string
          pdf_url: string | null
          titre: string
        }
        ComputedFields: never
        Insert: {
          archivee_le?: string | null
          contenu_hash: string
          contenu_html: string
          created_at?: string
          cree_par?: string | null
          entree_en_vigueur_le: string
          id?: string
          numero_version: string
          pdf_url?: string | null
          titre: string
        }
        Update: {
          archivee_le?: string | null
          contenu_hash?: string
          contenu_html?: string
          created_at?: string
          cree_par?: string | null
          entree_en_vigueur_le?: string
          id?: string
          numero_version?: string
          pdf_url?: string | null
          titre?: string
        }
        Relationships: [
          {
            foreignKeyName: "chartes_versions_cree_par_fkey"
            columns: ["cree_par"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "chartes_versions_cree_par_fkey"
            columns: ["cree_par"]
            isOneToOne: false
            referencedRelation: "profiles_public"
            referencedColumns: ["id"]
          },
        ]
      }
      contacts_anonymes: {
        Row: {
          created_at: string
          email: string
          id: string
          mailchimp_id: string | null
          merged_le: string | null
          origine_premiere: string
          prenom: string | null
          profile_id: string | null
          telephone: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          mailchimp_id?: string | null
          merged_le?: string | null
          origine_premiere?: string
          prenom?: string | null
          profile_id?: string | null
          telephone?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          mailchimp_id?: string | null
          merged_le?: string | null
          origine_premiere?: string
          prenom?: string | null
          profile_id?: string | null
          telephone?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "contacts_anonymes_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contacts_anonymes_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles_public"
            referencedColumns: ["id"]
          },
        ]
      }
      conversations_atelier: {
        Row: {
          created_at: string
          id: string
          nb_messages: number
          nb_reponses_depuis_resume: number
          resume: string | null
          titre: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          nb_messages?: number
          nb_reponses_depuis_resume?: number
          resume?: string | null
          titre?: string
          updated_at?: string
          user_id?: string
        }
        Update: {
          created_at?: string
          id?: string
          nb_messages?: number
          nb_reponses_depuis_resume?: number
          resume?: string | null
          titre?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "conversations_atelier_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conversations_atelier_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles_public"
            referencedColumns: ["id"]
          },
        ]
      }
      demandes_devis: {
        Row: {
          budget_indicatif: number | null
          contact_id: string
          created_at: string
          date_evenement: string | null
          date_precision: string | null
          email_admin_envoye_le: string | null
          email_contact: string
          email_prestataire_envoye_le: string | null
          id: string
          ip_client: string | null
          ip_pays: string | null
          lieu_evenement: string | null
          message: string
          moderation: string
          moderee_le: string | null
          moderee_par: string | null
          nom_contact: string
          nombre_invites_rang: string | null
          objet: Database["public"]["Enums"]["objet_demande"]
          prestataire_id: string
          profile_id: string | null
          raisons_suspicion: string[]
          score_suspicion: number
          source: string | null
          source_gclid_present: boolean | null
          source_groupe: string | null
          source_referrer_domaine: string | null
          source_utm_campaign: string | null
          source_utm_medium: string | null
          source_utm_source: string | null
          statut: Database["public"]["Enums"]["statut_demande"]
          telephone_contact: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          budget_indicatif?: number | null
          contact_id: string
          created_at?: string
          date_evenement?: string | null
          date_precision?: string | null
          email_admin_envoye_le?: string | null
          email_contact: string
          email_prestataire_envoye_le?: string | null
          id?: string
          ip_client?: string | null
          ip_pays?: string | null
          lieu_evenement?: string | null
          message: string
          moderation?: string
          moderee_le?: string | null
          moderee_par?: string | null
          nom_contact: string
          nombre_invites_rang?: string | null
          objet?: Database["public"]["Enums"]["objet_demande"]
          prestataire_id: string
          profile_id?: string | null
          raisons_suspicion?: string[]
          score_suspicion?: number
          source?: string | null
          source_gclid_present?: boolean | null
          source_groupe?: string | null
          source_referrer_domaine?: string | null
          source_utm_campaign?: string | null
          source_utm_medium?: string | null
          source_utm_source?: string | null
          statut?: Database["public"]["Enums"]["statut_demande"]
          telephone_contact?: string | null
          updated_at?: string
        }
        Update: {
          budget_indicatif?: number | null
          contact_id?: string
          created_at?: string
          date_evenement?: string | null
          date_precision?: string | null
          email_admin_envoye_le?: string | null
          email_contact?: string
          email_prestataire_envoye_le?: string | null
          id?: string
          ip_client?: string | null
          ip_pays?: string | null
          lieu_evenement?: string | null
          message?: string
          moderation?: string
          moderee_le?: string | null
          moderee_par?: string | null
          nom_contact?: string
          nombre_invites_rang?: string | null
          objet?: Database["public"]["Enums"]["objet_demande"]
          prestataire_id?: string
          profile_id?: string | null
          raisons_suspicion?: string[]
          score_suspicion?: number
          source?: string | null
          source_gclid_present?: boolean | null
          source_groupe?: string | null
          source_referrer_domaine?: string | null
          source_utm_campaign?: string | null
          source_utm_medium?: string | null
          source_utm_source?: string | null
          statut?: Database["public"]["Enums"]["statut_demande"]
          telephone_contact?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "demandes_devis_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts_anonymes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "demandes_devis_prestataire_id_fkey"
            columns: ["prestataire_id"]
            isOneToOne: false
            referencedRelation: "prestataires"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "demandes_devis_prestataire_id_fkey"
            columns: ["prestataire_id"]
            isOneToOne: false
            referencedRelation: "prestataires_public"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "demandes_devis_prestataire_id_fkey"
            columns: ["prestataire_id"]
            isOneToOne: false
            referencedRelation: "prestataires_public_all"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "demandes_devis_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "demandes_devis_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles_public"
            referencedColumns: ["id"]
          },
        ]
      }
      domaines_email_jetables: {
        Row: {
          created_at: string
          domaine: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          domaine: string
        }
        Update: {
          created_at?: string
          domaine?: string
        }
        Relationships: []
      }
      email_send_log: {
        Row: {
          created_at: string
          error_message: string | null
          id: string
          message_id: string | null
          metadata: Json | null
          recipient_email: string
          status: string
          template_name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          metadata?: Json | null
          recipient_email: string
          status: string
          template_name: string
        }
        Update: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          metadata?: Json | null
          recipient_email?: string
          status?: string
          template_name?: string
        }
        Relationships: []
      }
      email_send_state: {
        Row: {
          auth_email_ttl_minutes: number
          batch_size: number
          id: number
          retry_after_until: string | null
          send_delay_ms: number
          transactional_email_ttl_minutes: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          auth_email_ttl_minutes?: number
          batch_size?: number
          id?: number
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
          updated_at?: string
        }
        Update: {
          auth_email_ttl_minutes?: number
          batch_size?: number
          id?: number
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
          updated_at?: string
        }
        Relationships: []
      }
      email_textes: {
        Row: {
          corps: string | null
          corps_html: string | null
          created_at: string
          cta_label: string | null
          description: string | null
          destinataire: string
          display_name: string
          est_actif: boolean
          footer: string | null
          id: string
          intro: string | null
          sous_objet: string | null
          sujet: string
          template_name: string
          titre: string | null
          updated_at: string
          variables_disponibles: string[] | null
        }
        ComputedFields: never
        Insert: {
          corps?: string | null
          corps_html?: string | null
          created_at?: string
          cta_label?: string | null
          description?: string | null
          destinataire?: string
          display_name: string
          est_actif?: boolean
          footer?: string | null
          id?: string
          intro?: string | null
          sous_objet?: string | null
          sujet: string
          template_name: string
          titre?: string | null
          updated_at?: string
          variables_disponibles?: string[] | null
        }
        Update: {
          corps?: string | null
          corps_html?: string | null
          created_at?: string
          cta_label?: string | null
          description?: string | null
          destinataire?: string
          display_name?: string
          est_actif?: boolean
          footer?: string | null
          id?: string
          intro?: string | null
          sous_objet?: string | null
          sujet?: string
          template_name?: string
          titre?: string | null
          updated_at?: string
          variables_disponibles?: string[] | null
        }
        Relationships: []
      }
      email_unsubscribe_tokens: {
        Row: {
          created_at: string
          email: string
          id: string
          token: string
          used_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          token: string
          used_at?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          token?: string
          used_at?: string | null
        }
        Relationships: []
      }
      embeddings_a_recalculer: {
        Row: {
          demande_le: string
          prestataire_id: string
        }
        ComputedFields: never
        Insert: {
          demande_le?: string
          prestataire_id: string
        }
        Update: {
          demande_le?: string
          prestataire_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "embeddings_a_recalculer_prestataire_id_fkey"
            columns: ["prestataire_id"]
            isOneToOne: true
            referencedRelation: "prestataires"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "embeddings_a_recalculer_prestataire_id_fkey"
            columns: ["prestataire_id"]
            isOneToOne: true
            referencedRelation: "prestataires_public"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "embeddings_a_recalculer_prestataire_id_fkey"
            columns: ["prestataire_id"]
            isOneToOne: true
            referencedRelation: "prestataires_public_all"
            referencedColumns: ["id"]
          },
        ]
      }
      evenements_prestataire: {
        Row: {
          created_at: string
          id: string
          prestataire_id: string
          source_gclid_present: boolean | null
          source_groupe: string | null
          source_referrer_domaine: string | null
          source_utm_campaign: string | null
          source_utm_medium: string | null
          source_utm_source: string | null
          type: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          prestataire_id: string
          source_gclid_present?: boolean | null
          source_groupe?: string | null
          source_referrer_domaine?: string | null
          source_utm_campaign?: string | null
          source_utm_medium?: string | null
          source_utm_source?: string | null
          type: string
        }
        Update: {
          created_at?: string
          id?: string
          prestataire_id?: string
          source_gclid_present?: boolean | null
          source_groupe?: string | null
          source_referrer_domaine?: string | null
          source_utm_campaign?: string | null
          source_utm_medium?: string | null
          source_utm_source?: string | null
          type?: string
        }
        Relationships: [
          {
            foreignKeyName: "evenements_prestataire_prestataire_id_fkey"
            columns: ["prestataire_id"]
            isOneToOne: false
            referencedRelation: "prestataires"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "evenements_prestataire_prestataire_id_fkey"
            columns: ["prestataire_id"]
            isOneToOne: false
            referencedRelation: "prestataires_public"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "evenements_prestataire_prestataire_id_fkey"
            columns: ["prestataire_id"]
            isOneToOne: false
            referencedRelation: "prestataires_public_all"
            referencedColumns: ["id"]
          },
        ]
      }
      evenements_prestataire_backup_purge: {
        Row: {
          archive_le: string
          created_at: string | null
          id: string
          motif: string
          prestataire_id: string | null
          type: string | null
        }
        ComputedFields: never
        Insert: {
          archive_le?: string
          created_at?: string | null
          id: string
          motif: string
          prestataire_id?: string | null
          type?: string | null
        }
        Update: {
          archive_le?: string
          created_at?: string | null
          id?: string
          motif?: string
          prestataire_id?: string | null
          type?: string | null
        }
        Relationships: []
      }
      factures_pennylane: {
        Row: {
          created_at: string
          date_echeance: string | null
          date_facture: string | null
          devise: string
          erreur: string | null
          id: string
          montant_ht_cents: number | null
          montant_ttc_cents: number | null
          montant_tva_cents: number | null
          numero: string | null
          payload: Json | null
          pdf_url: string | null
          pennylane_customer_id: string | null
          pennylane_invoice_id: string | null
          prestataire_id: string
          source: string
          statut: string
          stripe_invoice_id: string | null
          stripe_payment_intent_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          date_echeance?: string | null
          date_facture?: string | null
          devise?: string
          erreur?: string | null
          id?: string
          montant_ht_cents?: number | null
          montant_ttc_cents?: number | null
          montant_tva_cents?: number | null
          numero?: string | null
          payload?: Json | null
          pdf_url?: string | null
          pennylane_customer_id?: string | null
          pennylane_invoice_id?: string | null
          prestataire_id: string
          source?: string
          statut?: string
          stripe_invoice_id?: string | null
          stripe_payment_intent_id?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          date_echeance?: string | null
          date_facture?: string | null
          devise?: string
          erreur?: string | null
          id?: string
          montant_ht_cents?: number | null
          montant_ttc_cents?: number | null
          montant_tva_cents?: number | null
          numero?: string | null
          payload?: Json | null
          pdf_url?: string | null
          pennylane_customer_id?: string | null
          pennylane_invoice_id?: string | null
          prestataire_id?: string
          source?: string
          statut?: string
          stripe_invoice_id?: string | null
          stripe_payment_intent_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "factures_pennylane_prestataire_id_fkey"
            columns: ["prestataire_id"]
            isOneToOne: false
            referencedRelation: "prestataires"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "factures_pennylane_prestataire_id_fkey"
            columns: ["prestataire_id"]
            isOneToOne: false
            referencedRelation: "prestataires_public"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "factures_pennylane_prestataire_id_fkey"
            columns: ["prestataire_id"]
            isOneToOne: false
            referencedRelation: "prestataires_public_all"
            referencedColumns: ["id"]
          },
        ]
      }
      favoris: {
        Row: {
          created_at: string
          id: string
          prestataire_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          prestataire_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          prestataire_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "favoris_prestataire_id_fkey"
            columns: ["prestataire_id"]
            isOneToOne: false
            referencedRelation: "prestataires"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "favoris_prestataire_id_fkey"
            columns: ["prestataire_id"]
            isOneToOne: false
            referencedRelation: "prestataires_public"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "favoris_prestataire_id_fkey"
            columns: ["prestataire_id"]
            isOneToOne: false
            referencedRelation: "prestataires_public_all"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "favoris_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "favoris_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles_public"
            referencedColumns: ["id"]
          },
        ]
      }
      historique_navigation: {
        Row: {
          consulte_le: string
          id: string
          nb_consultations: number
          prestataire_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          consulte_le?: string
          id?: string
          nb_consultations?: number
          prestataire_id: string
          user_id: string
        }
        Update: {
          consulte_le?: string
          id?: string
          nb_consultations?: number
          prestataire_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "historique_navigation_prestataire_id_fkey"
            columns: ["prestataire_id"]
            isOneToOne: false
            referencedRelation: "prestataires"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "historique_navigation_prestataire_id_fkey"
            columns: ["prestataire_id"]
            isOneToOne: false
            referencedRelation: "prestataires_public"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "historique_navigation_prestataire_id_fkey"
            columns: ["prestataire_id"]
            isOneToOne: false
            referencedRelation: "prestataires_public_all"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "historique_navigation_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "historique_navigation_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles_public"
            referencedColumns: ["id"]
          },
        ]
      }
      ia_budget_mois: {
        Row: {
          alerte_envoyee_le: string | null
          mois: string
          nb_appels: number
          suspension_levee_le: string | null
          total_eur: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          alerte_envoyee_le?: string | null
          mois: string
          nb_appels?: number
          suspension_levee_le?: string | null
          total_eur?: number
          updated_at?: string
        }
        Update: {
          alerte_envoyee_le?: string | null
          mois?: string
          nb_appels?: number
          suspension_levee_le?: string | null
          total_eur?: number
          updated_at?: string
        }
        Relationships: []
      }
      ia_logs: {
        Row: {
          cout_eur: number | null
          created_at: string
          duree_ms: number | null
          erreur: string | null
          id: string
          model: string
          prestataire_id: string | null
          provider: string
          statut: string
          stop_reason: string | null
          tokens_entree: number | null
          tokens_sortie: number | null
          usage: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          cout_eur?: number | null
          created_at?: string
          duree_ms?: number | null
          erreur?: string | null
          id?: string
          model: string
          prestataire_id?: string | null
          provider: string
          statut?: string
          stop_reason?: string | null
          tokens_entree?: number | null
          tokens_sortie?: number | null
          usage: string
          user_id?: string | null
        }
        Update: {
          cout_eur?: number | null
          created_at?: string
          duree_ms?: number | null
          erreur?: string | null
          id?: string
          model?: string
          prestataire_id?: string | null
          provider?: string
          statut?: string
          stop_reason?: string | null
          tokens_entree?: number | null
          tokens_sortie?: number | null
          usage?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ia_logs_prestataire_id_fkey"
            columns: ["prestataire_id"]
            isOneToOne: false
            referencedRelation: "prestataires"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ia_logs_prestataire_id_fkey"
            columns: ["prestataire_id"]
            isOneToOne: false
            referencedRelation: "prestataires_public"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ia_logs_prestataire_id_fkey"
            columns: ["prestataire_id"]
            isOneToOne: false
            referencedRelation: "prestataires_public_all"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ia_logs_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ia_logs_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles_public"
            referencedColumns: ["id"]
          },
        ]
      }
      ia_quotas: {
        Row: {
          assistant_jour: number
          bonus_assistant: number
          bonus_charte: number
          bonus_filtres: number
          bonus_livret: number
          bonus_vision: number
          charte_total: number
          filtres_jour: number
          jour: string
          livret_total: number
          updated_at: string
          user_id: string
          vision_total: number
        }
        ComputedFields: never
        Insert: {
          assistant_jour?: number
          bonus_assistant?: number
          bonus_charte?: number
          bonus_filtres?: number
          bonus_livret?: number
          bonus_vision?: number
          charte_total?: number
          filtres_jour?: number
          jour?: string
          livret_total?: number
          updated_at?: string
          user_id: string
          vision_total?: number
        }
        Update: {
          assistant_jour?: number
          bonus_assistant?: number
          bonus_charte?: number
          bonus_filtres?: number
          bonus_livret?: number
          bonus_vision?: number
          charte_total?: number
          filtres_jour?: number
          jour?: string
          livret_total?: number
          updated_at?: string
          user_id?: string
          vision_total?: number
        }
        Relationships: [
          {
            foreignKeyName: "ia_quotas_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ia_quotas_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles_public"
            referencedColumns: ["id"]
          },
        ]
      }
      ia_reglages: {
        Row: {
          cle: string
          description: string | null
          updated_at: string
          valeur: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          cle: string
          description?: string | null
          updated_at?: string
          valeur: NonNullable<Json>
        }
        Update: {
          cle?: string
          description?: string | null
          updated_at?: string
          valeur?: NonNullable<Json>
        }
        Relationships: []
      }
      ia_tarifs: {
        Row: {
          created_at: string
          model: string
          prix_entree_eur_par_million: number | null
          prix_sortie_eur_par_million: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          model: string
          prix_entree_eur_par_million?: number | null
          prix_sortie_eur_par_million?: number | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          model?: string
          prix_entree_eur_par_million?: number | null
          prix_sortie_eur_par_million?: number | null
          updated_at?: string
        }
        Relationships: []
      }
      ia_tests: {
        Row: {
          admin_id: string | null
          created_at: string
          demande_numero: string | null
          duree_ms: number | null
          erreur: string | null
          id: string
          message: string
          model: string
          note_francais: number | null
          note_pertinence: number | null
          note_regles: number | null
          prompt_label: string | null
          provider: string
          remarque: string | null
          reponse: string | null
          system: string | null
          temperature: number | null
          tokens_entree: number | null
          tokens_sortie: number | null
        }
        ComputedFields: never
        Insert: {
          admin_id?: string | null
          created_at?: string
          demande_numero?: string | null
          duree_ms?: number | null
          erreur?: string | null
          id?: string
          message: string
          model: string
          note_francais?: number | null
          note_pertinence?: number | null
          note_regles?: number | null
          prompt_label?: string | null
          provider: string
          remarque?: string | null
          reponse?: string | null
          system?: string | null
          temperature?: number | null
          tokens_entree?: number | null
          tokens_sortie?: number | null
        }
        Update: {
          admin_id?: string | null
          created_at?: string
          demande_numero?: string | null
          duree_ms?: number | null
          erreur?: string | null
          id?: string
          message?: string
          model?: string
          note_francais?: number | null
          note_pertinence?: number | null
          note_regles?: number | null
          prompt_label?: string | null
          provider?: string
          remarque?: string | null
          reponse?: string | null
          system?: string | null
          temperature?: number | null
          tokens_entree?: number | null
          tokens_sortie?: number | null
        }
        Relationships: []
      }
      inscriptions_tentatives: {
        Row: {
          created_at: string
          id: string
          ip_hash: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          ip_hash: string
        }
        Update: {
          created_at?: string
          id?: string
          ip_hash?: string
        }
        Relationships: []
      }
      invitation_tokens: {
        Row: {
          action: string
          consumed_at: string | null
          created_at: string
          expires_at: string
          ip_consumed: unknown
          jti: string
          prestataire_id: string | null
          user_agent_consumed: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          action?: string
          consumed_at?: string | null
          created_at?: string
          expires_at: string
          ip_consumed?: unknown
          jti: string
          prestataire_id?: string | null
          user_agent_consumed?: string | null
          user_id: string
        }
        Update: {
          action?: string
          consumed_at?: string | null
          created_at?: string
          expires_at?: string
          ip_consumed?: unknown
          jti?: string
          prestataire_id?: string | null
          user_agent_consumed?: string | null
          user_id?: string
        }
        Relationships: []
      }
      kpi_fiches_test: {
        Row: {
          created_at: string
          motif: string | null
          prestataire_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          motif?: string | null
          prestataire_id: string
        }
        Update: {
          created_at?: string
          motif?: string | null
          prestataire_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "kpi_fiches_test_prestataire_id_fkey"
            columns: ["prestataire_id"]
            isOneToOne: true
            referencedRelation: "prestataires"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "kpi_fiches_test_prestataire_id_fkey"
            columns: ["prestataire_id"]
            isOneToOne: true
            referencedRelation: "prestataires_public"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "kpi_fiches_test_prestataire_id_fkey"
            columns: ["prestataire_id"]
            isOneToOne: true
            referencedRelation: "prestataires_public_all"
            referencedColumns: ["id"]
          },
        ]
      }
      logs_admin: {
        Row: {
          action: string
          admin_id: string | null
          created_at: string
          details: Json | null
          entite: string | null
          entite_id: string | null
          id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          admin_id?: string | null
          created_at?: string
          details?: Json | null
          entite?: string | null
          entite_id?: string | null
          id?: string
        }
        Update: {
          action?: string
          admin_id?: string | null
          created_at?: string
          details?: Json | null
          entite?: string | null
          entite_id?: string | null
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "logs_admin_admin_id_fkey"
            columns: ["admin_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "logs_admin_admin_id_fkey"
            columns: ["admin_id"]
            isOneToOne: false
            referencedRelation: "profiles_public"
            referencedColumns: ["id"]
          },
        ]
      }
      messages: {
        Row: {
          contenu: string
          created_at: string
          demande_id: string
          envoye_par_email: boolean | null
          expediteur_id: string | null
          expediteur_type: Database["public"]["Enums"]["expediteur_type"]
          id: string
          lu_le: string | null
        }
        ComputedFields: never
        Insert: {
          contenu: string
          created_at?: string
          demande_id: string
          envoye_par_email?: boolean | null
          expediteur_id?: string | null
          expediteur_type: Database["public"]["Enums"]["expediteur_type"]
          id?: string
          lu_le?: string | null
        }
        Update: {
          contenu?: string
          created_at?: string
          demande_id?: string
          envoye_par_email?: boolean | null
          expediteur_id?: string | null
          expediteur_type?: Database["public"]["Enums"]["expediteur_type"]
          id?: string
          lu_le?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "messages_demande_id_fkey"
            columns: ["demande_id"]
            isOneToOne: false
            referencedRelation: "demandes_devis"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messages_expediteur_id_fkey"
            columns: ["expediteur_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messages_expediteur_id_fkey"
            columns: ["expediteur_id"]
            isOneToOne: false
            referencedRelation: "profiles_public"
            referencedColumns: ["id"]
          },
        ]
      }
      messages_atelier: {
        Row: {
          contenu: string
          conversation_id: string
          created_at: string
          id: string
          recommandations: NonNullable<Json>
          role: string
        }
        ComputedFields: never
        Insert: {
          contenu: string
          conversation_id: string
          created_at?: string
          id?: string
          recommandations?: NonNullable<Json>
          role: string
        }
        Update: {
          contenu?: string
          conversation_id?: string
          created_at?: string
          id?: string
          recommandations?: NonNullable<Json>
          role?: string
        }
        Relationships: [
          {
            foreignKeyName: "messages_atelier_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations_atelier"
            referencedColumns: ["id"]
          },
        ]
      }
      modeles_retroplanning: {
        Row: {
          actif: boolean
          categorie: string
          categorie_prestataire: string | null
          created_at: string
          description: string | null
          id: string
          lien_module: string | null
          message_assistant: string | null
          mois_avant: number
          ordre: number
          priorite: number
          titre: string
          types_ceremonie: string[]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          actif?: boolean
          categorie: string
          categorie_prestataire?: string | null
          created_at?: string
          description?: string | null
          id?: string
          lien_module?: string | null
          message_assistant?: string | null
          mois_avant: number
          ordre?: number
          priorite?: number
          titre: string
          types_ceremonie?: string[]
          updated_at?: string
        }
        Update: {
          actif?: boolean
          categorie?: string
          categorie_prestataire?: string | null
          created_at?: string
          description?: string | null
          id?: string
          lien_module?: string | null
          message_assistant?: string | null
          mois_avant?: number
          ordre?: number
          priorite?: number
          titre?: string
          types_ceremonie?: string[]
          updated_at?: string
        }
        Relationships: []
      }
      monitoring_alertes: {
        Row: {
          cle: string
          created_at: string
          dernier_envoi_le: string | null
          details: Json | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          cle: string
          created_at?: string
          dernier_envoi_le?: string | null
          details?: Json | null
          updated_at?: string
        }
        Update: {
          cle?: string
          created_at?: string
          dernier_envoi_le?: string | null
          details?: Json | null
          updated_at?: string
        }
        Relationships: []
      }
      notifications: {
        Row: {
          corps: string
          created_at: string
          id: string
          lien: string | null
          lu: boolean | null
          titre: string
          type: Database["public"]["Enums"]["type_notification"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          corps: string
          created_at?: string
          id?: string
          lien?: string | null
          lu?: boolean | null
          titre: string
          type: Database["public"]["Enums"]["type_notification"]
          user_id: string
        }
        Update: {
          corps?: string
          created_at?: string
          id?: string
          lien?: string | null
          lu?: boolean | null
          titre?: string
          type?: Database["public"]["Enums"]["type_notification"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notifications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notifications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles_public"
            referencedColumns: ["id"]
          },
        ]
      }
      oppositions_marketing: {
        Row: {
          created_at: string
          email: string
          id: string
          metadata: Json | null
          motif: string
          source: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          metadata?: Json | null
          motif: string
          source?: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          metadata?: Json | null
          motif?: string
          source?: string
        }
        Relationships: []
      }
      ornements_monogramme: {
        Row: {
          actif: boolean
          ambiances: string[]
          id: string
          nom: string
          ordre: number
        }
        ComputedFields: never
        Insert: {
          actif?: boolean
          ambiances?: string[]
          id: string
          nom: string
          ordre?: number
        }
        Update: {
          actif?: boolean
          ambiances?: string[]
          id?: string
          nom?: string
          ordre?: number
        }
        Relationships: []
      }
      pages_contenu: {
        Row: {
          builder_io_content_id: string | null
          contenu: string | null
          created_at: string
          est_publiee: boolean | null
          id: string
          meta_description: string | null
          meta_title: string | null
          slug: string
          titre: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          builder_io_content_id?: string | null
          contenu?: string | null
          created_at?: string
          est_publiee?: boolean | null
          id?: string
          meta_description?: string | null
          meta_title?: string | null
          slug: string
          titre: string
          updated_at?: string
        }
        Update: {
          builder_io_content_id?: string | null
          contenu?: string | null
          created_at?: string
          est_publiee?: boolean | null
          id?: string
          meta_description?: string | null
          meta_title?: string | null
          slug?: string
          titre?: string
          updated_at?: string
        }
        Relationships: []
      }
      pages_regions_mariage: {
        Row: {
          budget_max: number | null
          budget_min: number | null
          budget_moyen: number | null
          citation_llm: string | null
          conseils: NonNullable<Json>
          contenu_seo_bas: string | null
          created_at: string
          delai_reservation: string | null
          est_publiee: boolean
          faq: NonNullable<Json>
          id: string
          image_hero_url: string | null
          intro_editoriale: string | null
          meilleure_periode: string | null
          meta_description: string | null
          meta_title: string | null
          nom_region: string
          slug_region: string
          specificites: NonNullable<Json>
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          budget_max?: number | null
          budget_min?: number | null
          budget_moyen?: number | null
          citation_llm?: string | null
          conseils?: NonNullable<Json>
          contenu_seo_bas?: string | null
          created_at?: string
          delai_reservation?: string | null
          est_publiee?: boolean
          faq?: NonNullable<Json>
          id?: string
          image_hero_url?: string | null
          intro_editoriale?: string | null
          meilleure_periode?: string | null
          meta_description?: string | null
          meta_title?: string | null
          nom_region: string
          slug_region: string
          specificites?: NonNullable<Json>
          updated_at?: string
        }
        Update: {
          budget_max?: number | null
          budget_min?: number | null
          budget_moyen?: number | null
          citation_llm?: string | null
          conseils?: NonNullable<Json>
          contenu_seo_bas?: string | null
          created_at?: string
          delai_reservation?: string | null
          est_publiee?: boolean
          faq?: NonNullable<Json>
          id?: string
          image_hero_url?: string | null
          intro_editoriale?: string | null
          meilleure_periode?: string | null
          meta_description?: string | null
          meta_title?: string | null
          nom_region?: string
          slug_region?: string
          specificites?: NonNullable<Json>
          updated_at?: string
        }
        Relationships: []
      }
      photos_inspiration: {
        Row: {
          analyse_ia: Json | null
          analyse_le: string | null
          couleurs_dominantes: string[]
          created_at: string
          fichier_nom: string
          format: string
          hauteur: number | null
          id: string
          largeur: number | null
          storage_path: string
          taille_octets: number
          type: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          analyse_ia?: Json | null
          analyse_le?: string | null
          couleurs_dominantes?: string[]
          created_at?: string
          fichier_nom: string
          format: string
          hauteur?: number | null
          id?: string
          largeur?: number | null
          storage_path: string
          taille_octets: number
          type?: string
          user_id: string
        }
        Update: {
          analyse_ia?: Json | null
          analyse_le?: string | null
          couleurs_dominantes?: string[]
          created_at?: string
          fichier_nom?: string
          format?: string
          hauteur?: number | null
          id?: string
          largeur?: number | null
          storage_path?: string
          taille_octets?: number
          type?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "photos_inspiration_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "photos_inspiration_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles_public"
            referencedColumns: ["id"]
          },
        ]
      }
      planificateur: {
        Row: {
          created_at: string
          date_evenement: string | null
          donnees: NonNullable<Json>
          id: string
          nom_projet: string | null
          type: Database["public"]["Enums"]["type_planificateur"]
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          date_evenement?: string | null
          donnees?: NonNullable<Json>
          id?: string
          nom_projet?: string | null
          type: Database["public"]["Enums"]["type_planificateur"]
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          date_evenement?: string | null
          donnees?: NonNullable<Json>
          id?: string
          nom_projet?: string | null
          type?: Database["public"]["Enums"]["type_planificateur"]
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "planificateur_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "planificateur_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles_public"
            referencedColumns: ["id"]
          },
        ]
      }
      prerender_chaine_verrou: {
        Row: {
          chaine: string
          demarre_le: string
          dernier_saut: string
          id: boolean
          origine: string
        }
        ComputedFields: never
        Insert: {
          chaine: string
          demarre_le?: string
          dernier_saut?: string
          id?: boolean
          origine: string
        }
        Update: {
          chaine?: string
          demarre_le?: string
          dernier_saut?: string
          id?: boolean
          origine?: string
        }
        Relationships: []
      }
      prerender_queue: {
        Row: {
          created_at: string
          dernier_motif: string | null
          dernier_status: number | null
          force_rendu: boolean
          id: string
          page_type: string
          priorite: number
          rendu_le: string | null
          signature_donnees: string | null
          signature_donnees_rendue: string | null
          signature_rendue: string | null
          signature_visible: string | null
          source_id: string | null
          statut: string
          storage_path: string | null
          tentatives: number
          updated_at: string
          url_path: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          dernier_motif?: string | null
          dernier_status?: number | null
          force_rendu?: boolean
          id?: string
          page_type: string
          priorite?: number
          rendu_le?: string | null
          signature_donnees?: string | null
          signature_donnees_rendue?: string | null
          signature_rendue?: string | null
          signature_visible?: string | null
          source_id?: string | null
          statut?: string
          storage_path?: string | null
          tentatives?: number
          updated_at?: string
          url_path: string
        }
        Update: {
          created_at?: string
          dernier_motif?: string | null
          dernier_status?: number | null
          force_rendu?: boolean
          id?: string
          page_type?: string
          priorite?: number
          rendu_le?: string | null
          signature_donnees?: string | null
          signature_donnees_rendue?: string | null
          signature_rendue?: string | null
          signature_visible?: string | null
          source_id?: string | null
          statut?: string
          storage_path?: string | null
          tentatives?: number
          updated_at?: string
          url_path?: string
        }
        Relationships: []
      }
      prestataires: {
        Row: {
          adresse: string | null
          archivage_reporte_a: string | null
          archive_le: string | null
          brevo_email_hash: string | null
          categorie_fille_id: string | null
          categorie_mere_id: string
          champs_specifiques: Json | null
          charte_exemptee_jusqua: string | null
          charte_signee_le: string | null
          charte_version_signee: string | null
          code_postal: string | null
          compte_active_le: string | null
          created_at: string
          cree_par_admin: boolean | null
          date_premiere_publication: string | null
          demande_reactivation_le: string | null
          demande_reactivation_message: string | null
          dernier_contact_tunnel_a_envoye_le: string | null
          derniere_connexion_le: string | null
          description: string | null
          description_courte: string | null
          email_contact: string | null
          email_verifie:
            | Database["public"]["Enums"]["verification_email"]
            | null
          embedding: string | null
          embedding_hash: string | null
          embedding_le: string | null
          est_premium: boolean | null
          est_verifie: boolean | null
          fin_premium: string | null
          fin_visibilite_boost: string | null
          id: string
          latitude: number | null
          longitude: number | null
          magic_link_envoye_le: string | null
          magic_link_ouvert: boolean
          metadonnees_seo: Json | null
          migration_m01_envoye_le: string | null
          migration_m02_envoye_le: string | null
          migration_m03_envoye_le: string | null
          migration_m04_envoye_le: string | null
          migration_m05_envoye_le: string | null
          motif_suspension:
            | Database["public"]["Enums"]["motif_suspension_enum"]
            | null
          nom_commercial: string
          nom_commercial_norm: string | null
          nombre_avis: number | null
          nombre_demandes: number | null
          note_flexibilite: number | null
          note_moyenne: number | null
          note_professionnalisme: number | null
          note_qualite_prestation: number | null
          note_rapport_qualite_prix: number | null
          notes_admin: string | null
          notes_pre_inscription: string | null
          notification_charte_obsolete_envoyee_le: string | null
          origine: Database["public"]["Enums"]["origine_prestataire"]
          photo_principale_url: string | null
          premier_login_le: string | null
          prix_depart: number | null
          prix_max: number | null
          raison_sociale: string | null
          region: string
          relance_decouverte_j7_envoye_le: string | null
          relances_envoyees: number
          representant_nom: string | null
          representant_prenom: string | null
          score_classement: number | null
          siret: string | null
          site_web: string | null
          slug: string
          sources_hash: string | null
          statut: Database["public"]["Enums"]["statut_prestataire"]
          tags: string[] | null
          tags_ia: string[]
          tags_ia_hash: string | null
          taux_reponse: number | null
          taux_reponse_alerte_envoyee_le: string | null
          taux_reponse_calcule_le: string | null
          taux_reponse_nb_demandes_90j: number | null
          telephone: string | null
          tva_intracom: string | null
          updated_at: string
          url_facebook: string | null
          url_instagram: string | null
          url_pinterest: string | null
          url_tiktok: string | null
          urls_galerie: string[] | null
          user_id: string | null
          video_url: string | null
          ville: string
          zones_intervention: string[] | null
          calculer_score_classement_for_row: number | null
        }
        ComputedFields: "calculer_score_classement_for_row"
        Insert: {
          adresse?: string | null
          archivage_reporte_a?: string | null
          archive_le?: string | null
          brevo_email_hash?: string | null
          categorie_fille_id?: string | null
          categorie_mere_id: string
          champs_specifiques?: Json | null
          charte_exemptee_jusqua?: string | null
          charte_signee_le?: string | null
          charte_version_signee?: string | null
          code_postal?: string | null
          compte_active_le?: string | null
          created_at?: string
          cree_par_admin?: boolean | null
          date_premiere_publication?: string | null
          demande_reactivation_le?: string | null
          demande_reactivation_message?: string | null
          dernier_contact_tunnel_a_envoye_le?: string | null
          derniere_connexion_le?: string | null
          description?: string | null
          description_courte?: string | null
          email_contact?: string | null
          email_verifie?:
            | Database["public"]["Enums"]["verification_email"]
            | null
          embedding?: string | null
          embedding_hash?: string | null
          embedding_le?: string | null
          est_premium?: boolean | null
          est_verifie?: boolean | null
          fin_premium?: string | null
          fin_visibilite_boost?: string | null
          id?: string
          latitude?: number | null
          longitude?: number | null
          magic_link_envoye_le?: string | null
          magic_link_ouvert?: boolean
          metadonnees_seo?: Json | null
          migration_m01_envoye_le?: string | null
          migration_m02_envoye_le?: string | null
          migration_m03_envoye_le?: string | null
          migration_m04_envoye_le?: string | null
          migration_m05_envoye_le?: string | null
          motif_suspension?:
            | Database["public"]["Enums"]["motif_suspension_enum"]
            | null
          nom_commercial: string
          nom_commercial_norm?: never
          nombre_avis?: number | null
          nombre_demandes?: number | null
          note_flexibilite?: number | null
          note_moyenne?: number | null
          note_professionnalisme?: number | null
          note_qualite_prestation?: number | null
          note_rapport_qualite_prix?: number | null
          notes_admin?: string | null
          notes_pre_inscription?: string | null
          notification_charte_obsolete_envoyee_le?: string | null
          origine?: Database["public"]["Enums"]["origine_prestataire"]
          photo_principale_url?: string | null
          premier_login_le?: string | null
          prix_depart?: number | null
          prix_max?: number | null
          raison_sociale?: string | null
          region: string
          relance_decouverte_j7_envoye_le?: string | null
          relances_envoyees?: number
          representant_nom?: string | null
          representant_prenom?: string | null
          score_classement?: number | null
          siret?: string | null
          site_web?: string | null
          slug: string
          sources_hash?: string | null
          statut?: Database["public"]["Enums"]["statut_prestataire"]
          tags?: string[] | null
          tags_ia?: string[]
          tags_ia_hash?: string | null
          taux_reponse?: number | null
          taux_reponse_alerte_envoyee_le?: string | null
          taux_reponse_calcule_le?: string | null
          taux_reponse_nb_demandes_90j?: number | null
          telephone?: string | null
          tva_intracom?: string | null
          updated_at?: string
          url_facebook?: string | null
          url_instagram?: string | null
          url_pinterest?: string | null
          url_tiktok?: string | null
          urls_galerie?: string[] | null
          user_id?: string | null
          video_url?: string | null
          ville: string
          zones_intervention?: string[] | null
        }
        Update: {
          adresse?: string | null
          archivage_reporte_a?: string | null
          archive_le?: string | null
          brevo_email_hash?: string | null
          categorie_fille_id?: string | null
          categorie_mere_id?: string
          champs_specifiques?: Json | null
          charte_exemptee_jusqua?: string | null
          charte_signee_le?: string | null
          charte_version_signee?: string | null
          code_postal?: string | null
          compte_active_le?: string | null
          created_at?: string
          cree_par_admin?: boolean | null
          date_premiere_publication?: string | null
          demande_reactivation_le?: string | null
          demande_reactivation_message?: string | null
          dernier_contact_tunnel_a_envoye_le?: string | null
          derniere_connexion_le?: string | null
          description?: string | null
          description_courte?: string | null
          email_contact?: string | null
          email_verifie?:
            | Database["public"]["Enums"]["verification_email"]
            | null
          embedding?: string | null
          embedding_hash?: string | null
          embedding_le?: string | null
          est_premium?: boolean | null
          est_verifie?: boolean | null
          fin_premium?: string | null
          fin_visibilite_boost?: string | null
          id?: string
          latitude?: number | null
          longitude?: number | null
          magic_link_envoye_le?: string | null
          magic_link_ouvert?: boolean
          metadonnees_seo?: Json | null
          migration_m01_envoye_le?: string | null
          migration_m02_envoye_le?: string | null
          migration_m03_envoye_le?: string | null
          migration_m04_envoye_le?: string | null
          migration_m05_envoye_le?: string | null
          motif_suspension?:
            | Database["public"]["Enums"]["motif_suspension_enum"]
            | null
          nom_commercial?: string
          nom_commercial_norm?: never
          nombre_avis?: number | null
          nombre_demandes?: number | null
          note_flexibilite?: number | null
          note_moyenne?: number | null
          note_professionnalisme?: number | null
          note_qualite_prestation?: number | null
          note_rapport_qualite_prix?: number | null
          notes_admin?: string | null
          notes_pre_inscription?: string | null
          notification_charte_obsolete_envoyee_le?: string | null
          origine?: Database["public"]["Enums"]["origine_prestataire"]
          photo_principale_url?: string | null
          premier_login_le?: string | null
          prix_depart?: number | null
          prix_max?: number | null
          raison_sociale?: string | null
          region?: string
          relance_decouverte_j7_envoye_le?: string | null
          relances_envoyees?: number
          representant_nom?: string | null
          representant_prenom?: string | null
          score_classement?: number | null
          siret?: string | null
          site_web?: string | null
          slug?: string
          sources_hash?: string | null
          statut?: Database["public"]["Enums"]["statut_prestataire"]
          tags?: string[] | null
          tags_ia?: string[]
          tags_ia_hash?: string | null
          taux_reponse?: number | null
          taux_reponse_alerte_envoyee_le?: string | null
          taux_reponse_calcule_le?: string | null
          taux_reponse_nb_demandes_90j?: number | null
          telephone?: string | null
          tva_intracom?: string | null
          updated_at?: string
          url_facebook?: string | null
          url_instagram?: string | null
          url_pinterest?: string | null
          url_tiktok?: string | null
          urls_galerie?: string[] | null
          user_id?: string | null
          video_url?: string | null
          ville?: string
          zones_intervention?: string[] | null
        }
        Relationships: [
          {
            foreignKeyName: "prestataires_categorie_fille_id_fkey"
            columns: ["categorie_fille_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "prestataires_categorie_fille_id_fkey"
            columns: ["categorie_fille_id"]
            isOneToOne: false
            referencedRelation: "categories_compteurs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "prestataires_categorie_mere_id_fkey"
            columns: ["categorie_mere_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "prestataires_categorie_mere_id_fkey"
            columns: ["categorie_mere_id"]
            isOneToOne: false
            referencedRelation: "categories_compteurs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "prestataires_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "prestataires_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles_public"
            referencedColumns: ["id"]
          },
        ]
      }
      prestataires_photos_dimensions: {
        Row: {
          created_at: string
          erreur: string | null
          hauteur: number | null
          largeur: number | null
          mesure_le: string | null
          prestataire_id: string
          tentatives: number
          url: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          erreur?: string | null
          hauteur?: number | null
          largeur?: number | null
          mesure_le?: string | null
          prestataire_id: string
          tentatives?: number
          url: string
        }
        Update: {
          created_at?: string
          erreur?: string | null
          hauteur?: number | null
          largeur?: number | null
          mesure_le?: string | null
          prestataire_id?: string
          tentatives?: number
          url?: string
        }
        Relationships: [
          {
            foreignKeyName: "prestataires_photos_dimensions_prestataire_id_fkey"
            columns: ["prestataire_id"]
            isOneToOne: false
            referencedRelation: "prestataires"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "prestataires_photos_dimensions_prestataire_id_fkey"
            columns: ["prestataire_id"]
            isOneToOne: false
            referencedRelation: "prestataires_public"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "prestataires_photos_dimensions_prestataire_id_fkey"
            columns: ["prestataire_id"]
            isOneToOne: false
            referencedRelation: "prestataires_public_all"
            referencedColumns: ["id"]
          },
        ]
      }
      prestataires_videos: {
        Row: {
          created_at: string
          duree_seconds: number | null
          id: string
          ordre_affichage: number
          prestataire_id: string
          taille_bytes: number | null
          updated_at: string
          url_thumbnail: string | null
          url_video: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          duree_seconds?: number | null
          id?: string
          ordre_affichage?: number
          prestataire_id: string
          taille_bytes?: number | null
          updated_at?: string
          url_thumbnail?: string | null
          url_video: string
        }
        Update: {
          created_at?: string
          duree_seconds?: number | null
          id?: string
          ordre_affichage?: number
          prestataire_id?: string
          taille_bytes?: number | null
          updated_at?: string
          url_thumbnail?: string | null
          url_video?: string
        }
        Relationships: [
          {
            foreignKeyName: "prestataires_videos_prestataire_id_fkey"
            columns: ["prestataire_id"]
            isOneToOne: false
            referencedRelation: "prestataires"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "prestataires_videos_prestataire_id_fkey"
            columns: ["prestataire_id"]
            isOneToOne: false
            referencedRelation: "prestataires_public"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "prestataires_videos_prestataire_id_fkey"
            columns: ["prestataire_id"]
            isOneToOne: false
            referencedRelation: "prestataires_public_all"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          cgu_acceptees_le: string | null
          cgu_version_acceptee: string | null
          compte_supprime_le: string | null
          consentement_marketing: boolean
          consentement_marketing_le: string | null
          consentement_marketing_source: string | null
          created_at: string
          date_naissance: string | null
          email: string
          id: string
          mot_de_passe_defini_le: string | null
          nom: string | null
          preferences_notifications: Json | null
          prenom: string | null
          telephone: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          cgu_acceptees_le?: string | null
          cgu_version_acceptee?: string | null
          compte_supprime_le?: string | null
          consentement_marketing?: boolean
          consentement_marketing_le?: string | null
          consentement_marketing_source?: string | null
          created_at?: string
          date_naissance?: string | null
          email: string
          id: string
          mot_de_passe_defini_le?: string | null
          nom?: string | null
          preferences_notifications?: Json | null
          prenom?: string | null
          telephone?: string | null
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          cgu_acceptees_le?: string | null
          cgu_version_acceptee?: string | null
          compte_supprime_le?: string | null
          consentement_marketing?: boolean
          consentement_marketing_le?: string | null
          consentement_marketing_source?: string | null
          created_at?: string
          date_naissance?: string | null
          email?: string
          id?: string
          mot_de_passe_defini_le?: string | null
          nom?: string | null
          preferences_notifications?: Json | null
          prenom?: string | null
          telephone?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      profils_mariage: {
        Row: {
          ambiances: string[]
          budget_fourchette: string | null
          cadre: string | null
          couleurs_aimees: string[]
          couleurs_evitees: string[]
          created_at: string
          date_annee: number | null
          date_mariage: string | null
          date_mois: number | null
          departements: string[]
          description_libre: string | null
          formalite: number | null
          lieu_code: string | null
          lieu_libelle: string | null
          lieu_type: string | null
          matieres: string[]
          nb_invites: string | null
          questionnaire_termine_le: string | null
          region: string | null
          types_ceremonie: string[]
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          ambiances?: string[]
          budget_fourchette?: string | null
          cadre?: string | null
          couleurs_aimees?: string[]
          couleurs_evitees?: string[]
          created_at?: string
          date_annee?: number | null
          date_mariage?: string | null
          date_mois?: number | null
          departements?: string[]
          description_libre?: string | null
          formalite?: number | null
          lieu_code?: string | null
          lieu_libelle?: string | null
          lieu_type?: string | null
          matieres?: string[]
          nb_invites?: string | null
          questionnaire_termine_le?: string | null
          region?: string | null
          types_ceremonie?: string[]
          updated_at?: string
          user_id: string
        }
        Update: {
          ambiances?: string[]
          budget_fourchette?: string | null
          cadre?: string | null
          couleurs_aimees?: string[]
          couleurs_evitees?: string[]
          created_at?: string
          date_annee?: number | null
          date_mariage?: string | null
          date_mois?: number | null
          departements?: string[]
          description_libre?: string | null
          formalite?: number | null
          lieu_code?: string | null
          lieu_libelle?: string | null
          lieu_type?: string | null
          matieres?: string[]
          nb_invites?: string | null
          questionnaire_termine_le?: string | null
          region?: string | null
          types_ceremonie?: string[]
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "profils_mariage_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profils_mariage_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles_public"
            referencedColumns: ["id"]
          },
        ]
      }
      prompts_ia: {
        Row: {
          actif: boolean
          contenu: string
          created_at: string
          effort: string | null
          format_json: boolean
          id: string
          max_tokens: number
          titre: string
          updated_at: string
          usage: string
          version: number
        }
        ComputedFields: never
        Insert: {
          actif?: boolean
          contenu: string
          created_at?: string
          effort?: string | null
          format_json?: boolean
          id?: string
          max_tokens?: number
          titre: string
          updated_at?: string
          usage: string
          version?: number
        }
        Update: {
          actif?: boolean
          contenu?: string
          created_at?: string
          effort?: string | null
          format_json?: boolean
          id?: string
          max_tokens?: number
          titre?: string
          updated_at?: string
          usage?: string
          version?: number
        }
        Relationships: []
      }
      retours_atelier: {
        Row: {
          commentaire: string | null
          copie_question: string | null
          copie_recommandations: NonNullable<Json>
          copie_reponse: string | null
          created_at: string
          id: string
          message_id: string | null
          note: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          commentaire?: string | null
          copie_question?: string | null
          copie_recommandations?: NonNullable<Json>
          copie_reponse?: string | null
          created_at?: string
          id?: string
          message_id?: string | null
          note: string
          user_id?: string
        }
        Update: {
          commentaire?: string | null
          copie_question?: string | null
          copie_recommandations?: NonNullable<Json>
          copie_reponse?: string | null
          created_at?: string
          id?: string
          message_id?: string | null
          note?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "retours_atelier_message_id_fkey"
            columns: ["message_id"]
            isOneToOne: false
            referencedRelation: "messages_atelier"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "retours_atelier_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "retours_atelier_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles_public"
            referencedColumns: ["id"]
          },
        ]
      }
      sessions_fiche: {
        Row: {
          created_at: string
          duree_seconds: number | null
          ended_at: string | null
          id: string
          prestataire_id: string
          rebond: boolean | null
          referrer: string | null
          session_id: string
          started_at: string
          user_agent: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          duree_seconds?: number | null
          ended_at?: string | null
          id?: string
          prestataire_id: string
          rebond?: boolean | null
          referrer?: string | null
          session_id: string
          started_at?: string
          user_agent?: string | null
        }
        Update: {
          created_at?: string
          duree_seconds?: number | null
          ended_at?: string | null
          id?: string
          prestataire_id?: string
          rebond?: boolean | null
          referrer?: string | null
          session_id?: string
          started_at?: string
          user_agent?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "sessions_fiche_prestataire_id_fkey"
            columns: ["prestataire_id"]
            isOneToOne: false
            referencedRelation: "prestataires"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sessions_fiche_prestataire_id_fkey"
            columns: ["prestataire_id"]
            isOneToOne: false
            referencedRelation: "prestataires_public"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sessions_fiche_prestataire_id_fkey"
            columns: ["prestataire_id"]
            isOneToOne: false
            referencedRelation: "prestataires_public_all"
            referencedColumns: ["id"]
          },
        ]
      }
      signatures_charte: {
        Row: {
          charte_hash: string
          charte_numero_version: string
          charte_version_id: string
          created_at: string
          email_confirmation_envoye_le: string | null
          id: string
          ip_signataire: unknown
          methode_auth: string
          prestataire_id: string
          profile_id: string
          signe_le: string
          user_agent: string
        }
        ComputedFields: never
        Insert: {
          charte_hash: string
          charte_numero_version: string
          charte_version_id: string
          created_at?: string
          email_confirmation_envoye_le?: string | null
          id?: string
          ip_signataire?: unknown
          methode_auth: string
          prestataire_id: string
          profile_id: string
          signe_le?: string
          user_agent: string
        }
        Update: {
          charte_hash?: string
          charte_numero_version?: string
          charte_version_id?: string
          created_at?: string
          email_confirmation_envoye_le?: string | null
          id?: string
          ip_signataire?: unknown
          methode_auth?: string
          prestataire_id?: string
          profile_id?: string
          signe_le?: string
          user_agent?: string
        }
        Relationships: [
          {
            foreignKeyName: "signatures_charte_charte_version_id_fkey"
            columns: ["charte_version_id"]
            isOneToOne: false
            referencedRelation: "chartes_versions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "signatures_charte_prestataire_id_fkey"
            columns: ["prestataire_id"]
            isOneToOne: false
            referencedRelation: "prestataires"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "signatures_charte_prestataire_id_fkey"
            columns: ["prestataire_id"]
            isOneToOne: false
            referencedRelation: "prestataires_public"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "signatures_charte_prestataire_id_fkey"
            columns: ["prestataire_id"]
            isOneToOne: false
            referencedRelation: "prestataires_public_all"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "signatures_charte_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "signatures_charte_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles_public"
            referencedColumns: ["id"]
          },
        ]
      }
      suppressed_emails: {
        Row: {
          created_at: string
          email: string
          id: string
          metadata: Json | null
          reason: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          metadata?: Json | null
          reason: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          metadata?: Json | null
          reason?: string
        }
        Relationships: []
      }
      taches_couple: {
        Row: {
          categorie: string
          created_at: string
          date_echeance: string
          description: string | null
          echeance_modifiee: boolean
          echeance_origine: string | null
          faite: boolean
          faite_le: string | null
          id: string
          masquee: boolean
          masquee_auto: boolean
          modele_id: string | null
          perso: boolean
          priorite: number
          titre: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          categorie: string
          created_at?: string
          date_echeance: string
          description?: string | null
          echeance_modifiee?: boolean
          echeance_origine?: string | null
          faite?: boolean
          faite_le?: string | null
          id?: string
          masquee?: boolean
          masquee_auto?: boolean
          modele_id?: string | null
          perso?: boolean
          priorite?: number
          titre: string
          updated_at?: string
          user_id: string
        }
        Update: {
          categorie?: string
          created_at?: string
          date_echeance?: string
          description?: string | null
          echeance_modifiee?: boolean
          echeance_origine?: string | null
          faite?: boolean
          faite_le?: string | null
          id?: string
          masquee?: boolean
          masquee_auto?: boolean
          modele_id?: string | null
          perso?: boolean
          priorite?: number
          titre?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "taches_couple_modele_id_fkey"
            columns: ["modele_id"]
            isOneToOne: false
            referencedRelation: "modeles_retroplanning"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "taches_couple_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "taches_couple_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles_public"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      zones_intervention_backup: {
        Row: {
          created_at: string
          id: string
          prestataire_id: string
          zones_apres: string[] | null
          zones_avant: string[] | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          prestataire_id: string
          zones_apres?: string[] | null
          zones_avant?: string[] | null
        }
        Update: {
          created_at?: string
          id?: string
          prestataire_id?: string
          zones_apres?: string[] | null
          zones_avant?: string[] | null
        }
        Relationships: [
          {
            foreignKeyName: "zones_intervention_backup_prestataire_id_fkey"
            columns: ["prestataire_id"]
            isOneToOne: false
            referencedRelation: "prestataires"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "zones_intervention_backup_prestataire_id_fkey"
            columns: ["prestataire_id"]
            isOneToOne: false
            referencedRelation: "prestataires_public"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "zones_intervention_backup_prestataire_id_fkey"
            columns: ["prestataire_id"]
            isOneToOne: false
            referencedRelation: "prestataires_public_all"
            referencedColumns: ["id"]
          },
        ]
      }
      zones_reference: {
        Row: {
          created_at: string
          dept_code: string | null
          id: string
          label: string
          parent_region_label: string | null
          parent_region_slug: string | null
          parent_region_zone_value: string | null
          slug: string
          type: string
          zone_value: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          dept_code?: string | null
          id?: string
          label: string
          parent_region_label?: string | null
          parent_region_slug?: string | null
          parent_region_zone_value?: string | null
          slug: string
          type: string
          zone_value: string
        }
        Update: {
          created_at?: string
          dept_code?: string | null
          id?: string
          label?: string
          parent_region_label?: string | null
          parent_region_slug?: string | null
          parent_region_zone_value?: string | null
          slug?: string
          type?: string
          zone_value?: string
        }
        Relationships: []
      }
    }
    Views: {
      categories_compteurs: {
        Row: {
          id: string | null
          nb_prestataires_actifs: number | null
          parent_id: string | null
          slug: string | null
        }
        ComputedFields: never
        Insert: {
          id?: string | null
          nb_prestataires_actifs?: never
          parent_id?: string | null
          slug?: string | null
        }
        Update: {
          id?: string | null
          nb_prestataires_actifs?: never
          parent_id?: string | null
          slug?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "categories_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "categories_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "categories_compteurs"
            referencedColumns: ["id"]
          },
        ]
      }
      prestataires_public: {
        Row: {
          a_telephone: boolean | null
          adresse: string | null
          categorie_fille_id: string | null
          categorie_mere_id: string | null
          champs_specifiques: Json | null
          code_postal: string | null
          created_at: string | null
          date_premiere_publication: string | null
          description: string | null
          description_courte: string | null
          est_premium: boolean | null
          est_verifie: boolean | null
          id: string | null
          latitude: number | null
          longitude: number | null
          metadonnees_seo: Json | null
          nom_commercial: string | null
          nombre_avis: number | null
          note_flexibilite: number | null
          note_moyenne: number | null
          note_professionnalisme: number | null
          note_qualite_prestation: number | null
          note_rapport_qualite_prix: number | null
          photo_principale_url: string | null
          prix_depart: number | null
          prix_max: number | null
          region: string | null
          score_tri: number | null
          site_web: string | null
          slug: string | null
          statut: Database["public"]["Enums"]["statut_prestataire"] | null
          tags: string[] | null
          taux_reponse: number | null
          taux_reponse_nb_demandes_90j: number | null
          updated_at: string | null
          url_facebook: string | null
          url_instagram: string | null
          url_pinterest: string | null
          url_tiktok: string | null
          urls_galerie: string[] | null
          video_url: string | null
          videos_json: Json | null
          ville: string | null
          zones_intervention: string[] | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "prestataires_categorie_fille_id_fkey"
            columns: ["categorie_fille_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "prestataires_categorie_fille_id_fkey"
            columns: ["categorie_fille_id"]
            isOneToOne: false
            referencedRelation: "categories_compteurs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "prestataires_categorie_mere_id_fkey"
            columns: ["categorie_mere_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "prestataires_categorie_mere_id_fkey"
            columns: ["categorie_mere_id"]
            isOneToOne: false
            referencedRelation: "categories_compteurs"
            referencedColumns: ["id"]
          },
        ]
      }
      prestataires_public_all: {
        Row: {
          adresse: string | null
          categorie_fille_id: string | null
          categorie_mere_id: string | null
          champs_specifiques: Json | null
          charte_version_signee: string | null
          code_postal: string | null
          created_at: string | null
          cree_par_admin: boolean | null
          date_premiere_publication: string | null
          demande_reactivation_le: string | null
          description: string | null
          description_courte: string | null
          email_contact: string | null
          est_premium: boolean | null
          est_verifie: boolean | null
          fin_premium: string | null
          fin_visibilite_boost: string | null
          id: string | null
          latitude: number | null
          longitude: number | null
          metadonnees_seo: Json | null
          nom_commercial: string | null
          nombre_avis: number | null
          nombre_demandes: number | null
          note_flexibilite: number | null
          note_moyenne: number | null
          note_professionnalisme: number | null
          note_qualite_prestation: number | null
          note_rapport_qualite_prix: number | null
          photo_principale_url: string | null
          premier_login_le: string | null
          prix_depart: number | null
          prix_max: number | null
          region: string | null
          site_web: string | null
          slug: string | null
          statut: Database["public"]["Enums"]["statut_prestataire"] | null
          tags: string[] | null
          telephone: string | null
          updated_at: string | null
          url_facebook: string | null
          url_instagram: string | null
          url_pinterest: string | null
          url_tiktok: string | null
          urls_galerie: string[] | null
          user_id: string | null
          video_url: string | null
          ville: string | null
          zones_intervention: string[] | null
        }
        ComputedFields: never
        Insert: {
          adresse?: string | null
          categorie_fille_id?: string | null
          categorie_mere_id?: string | null
          champs_specifiques?: Json | null
          charte_version_signee?: string | null
          code_postal?: string | null
          created_at?: string | null
          cree_par_admin?: boolean | null
          date_premiere_publication?: string | null
          demande_reactivation_le?: string | null
          description?: string | null
          description_courte?: string | null
          email_contact?: string | null
          est_premium?: boolean | null
          est_verifie?: boolean | null
          fin_premium?: string | null
          fin_visibilite_boost?: string | null
          id?: string | null
          latitude?: number | null
          longitude?: number | null
          metadonnees_seo?: Json | null
          nom_commercial?: string | null
          nombre_avis?: number | null
          nombre_demandes?: number | null
          note_flexibilite?: number | null
          note_moyenne?: number | null
          note_professionnalisme?: number | null
          note_qualite_prestation?: number | null
          note_rapport_qualite_prix?: number | null
          photo_principale_url?: string | null
          premier_login_le?: string | null
          prix_depart?: number | null
          prix_max?: number | null
          region?: string | null
          site_web?: string | null
          slug?: string | null
          statut?: Database["public"]["Enums"]["statut_prestataire"] | null
          tags?: string[] | null
          telephone?: string | null
          updated_at?: string | null
          url_facebook?: string | null
          url_instagram?: string | null
          url_pinterest?: string | null
          url_tiktok?: string | null
          urls_galerie?: string[] | null
          user_id?: string | null
          video_url?: string | null
          ville?: string | null
          zones_intervention?: string[] | null
        }
        Update: {
          adresse?: string | null
          categorie_fille_id?: string | null
          categorie_mere_id?: string | null
          champs_specifiques?: Json | null
          charte_version_signee?: string | null
          code_postal?: string | null
          created_at?: string | null
          cree_par_admin?: boolean | null
          date_premiere_publication?: string | null
          demande_reactivation_le?: string | null
          description?: string | null
          description_courte?: string | null
          email_contact?: string | null
          est_premium?: boolean | null
          est_verifie?: boolean | null
          fin_premium?: string | null
          fin_visibilite_boost?: string | null
          id?: string | null
          latitude?: number | null
          longitude?: number | null
          metadonnees_seo?: Json | null
          nom_commercial?: string | null
          nombre_avis?: number | null
          nombre_demandes?: number | null
          note_flexibilite?: number | null
          note_moyenne?: number | null
          note_professionnalisme?: number | null
          note_qualite_prestation?: number | null
          note_rapport_qualite_prix?: number | null
          photo_principale_url?: string | null
          premier_login_le?: string | null
          prix_depart?: number | null
          prix_max?: number | null
          region?: string | null
          site_web?: string | null
          slug?: string | null
          statut?: Database["public"]["Enums"]["statut_prestataire"] | null
          tags?: string[] | null
          telephone?: string | null
          updated_at?: string | null
          url_facebook?: string | null
          url_instagram?: string | null
          url_pinterest?: string | null
          url_tiktok?: string | null
          urls_galerie?: string[] | null
          user_id?: string | null
          video_url?: string | null
          ville?: string | null
          zones_intervention?: string[] | null
        }
        Relationships: [
          {
            foreignKeyName: "prestataires_categorie_fille_id_fkey"
            columns: ["categorie_fille_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "prestataires_categorie_fille_id_fkey"
            columns: ["categorie_fille_id"]
            isOneToOne: false
            referencedRelation: "categories_compteurs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "prestataires_categorie_mere_id_fkey"
            columns: ["categorie_mere_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "prestataires_categorie_mere_id_fkey"
            columns: ["categorie_mere_id"]
            isOneToOne: false
            referencedRelation: "categories_compteurs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "prestataires_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "prestataires_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles_public"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles_public: {
        Row: {
          id: string | null
          nom: string | null
          prenom: string | null
        }
        ComputedFields: never
        Insert: {
          id?: string | null
          nom?: never
          prenom?: string | null
        }
        Update: {
          id?: string | null
          nom?: never
          prenom?: string | null
        }
        Relationships: []
      }
    }
    Functions: {
      _source_txt: { Args: { _j: Json; _k: string }; Returns: string }
      admin_delete_user_cascade: {
        Args: { p_admin_id: string; p_user_id: string }
        Returns: undefined
      }
      admin_statistiques_activite_hebdo: {
        Args: Record<PropertyKey, never>
        Returns: {
          demandes_devis: number
          est_partielle: boolean
          semaine_debut: string
          telephones: number
          visites: number
        }[]
      }
      admin_stats_zones_categories: {
        Args: Record<PropertyKey, never>
        Returns: {
          categorie_mere_id: string
          categorie_nom: string
          dept_code: string
          label: string
          nb: number
          parent_region_zone_value: string
          scope: string
          statut: Database["public"]["Enums"]["statut_prestataire"]
          zone_type: string
          zone_value: string
        }[]
      }
      admin_stats_zones_categories_json: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      annuler_quota_ia: {
        Args: { p_usage: string; p_user_id: string }
        Returns: undefined
      }
      appeler_notification_demandes: {
        Args: { p_ids: string[]; p_kind: string }
        Returns: undefined
      }
      brevo_compteurs_journal: {
        Args: {
          p_ids: string[]
          p_motif?: string
          p_status?: number
          p_statut: string
        }
        Returns: number
      }
      brevo_compteurs_prestataires: {
        Args: { p_limit?: number; p_offset?: number }
        Returns: {
          email: string
          nb_demandes: number
          nb_favoris: number
          nb_vues: number
          note_moyenne: number
          oppose: boolean
          prestataire_id: string
          taux_reponse: number
        }[]
      }
      brevo_dates_offre_lancement: {
        Args: { p_ids: string[] }
        Returns: {
          fin_offre_lancement: string
          prestataire_id: string
        }[]
      }
      brevo_sync_prestataire_wake: {
        Args: { p_kind: string; p_prestataire_id: string }
        Returns: undefined
      }
      calculer_score_classement: {
        Args: { p_prestataire_id: string }
        Returns: number
      }
      calculer_score_classement_for_row: {
        Args: {
          p: Omit<
            Database["public"]["Tables"]["prestataires"]["Row"],
            Database["public"]["Tables"]["prestataires"]["ComputedFields"]
          >
        }
        Returns: number
      }
      calculer_taux_reponse: {
        Args: { p_prestataire_id: string }
        Returns: {
          nb_demandes: number
          taux: number
        }[]
      }
      can_review_prestataire: {
        Args: { p_prestataire_id: string }
        Returns: boolean
      }
      can_write_prestataire_photo: {
        Args: { p_path: string }
        Returns: boolean
      }
      can_write_prestataire_video: {
        Args: { p_path: string }
        Returns: boolean
      }
      charte_ok_pour_publication: {
        Args: { p_charte_exemptee_jusqua: string; p_charte_signee_le: string }
        Returns: boolean
      }
      classer_source_conversion: {
        Args: { _gclid: boolean; _medium: string; _ref: string; _src: string }
        Returns: string
      }
      cle_zone_normalisee: { Args: { p_valeur: string }; Returns: string }
      compter_options_filtres: {
        Args: {
          p_avec_avis?: boolean
          p_budget_max?: number
          p_budget_min?: number
          p_categorie_fille?: string
          p_categorie_mere: string
          p_champs?: Json
          p_note_min?: number
          p_rayon_km?: number
          p_ville_lat?: number
          p_ville_lng?: number
          p_zone_region?: string
          p_zones?: string[]
        }
        Returns: {
          champ: string
          filtre_rapide: boolean
          label: string
          nb: number
          nb_champ: number
          option: string
          ordre_affichage: number
          type_champ: string
        }[]
      }
      date_limite_offre_lancement: {
        Args: { p_invitation: string }
        Returns: string
      }
      date_reference_mariage: { Args: { _uid: string }; Returns: string }
      definir_consentement_marketing: {
        Args: { p_consent: boolean }
        Returns: boolean
      }
      departement_depuis_cp: { Args: { p_cp: string }; Returns: string }
      echeance_retroplanning: {
        Args: { _mois_avant: number; _ref: string }
        Returns: string
      }
      enregistrer_consultation_prestataire: {
        Args: { p_prestataire_id: string }
        Returns: undefined
      }
      filtrer_prestataires: {
        Args: {
          p_avec_avis?: boolean
          p_budget_max?: number
          p_budget_min?: number
          p_categorie_fille?: string
          p_categorie_mere: string
          p_champs?: Json
          p_decalage?: number
          p_limite?: number
          p_note_min?: number
          p_rayon_km?: number
          p_tri?: string
          p_ville_lat?: number
          p_ville_lng?: number
          p_ville_texte?: string
          p_zone_region?: string
          p_zones?: string[]
        }
        Returns: {
          champs_specifiques: Json
          code_postal: string
          description_courte: string
          distance_km: number
          est_premium: boolean
          est_verifie: boolean
          id: string
          latitude: number
          longitude: number
          nb_total: number
          nom_commercial: string
          nombre_avis: number
          note_moyenne: number
          photo_principale_url: string
          prix_depart: number
          region: string
          score_tri: number
          slug: string
          tags: string[]
          taux_reponse: number
          taux_reponse_nb_demandes_90j: number
          urls_galerie: string[]
          ville: string
          zones_intervention: string[]
        }[]
      }
      formater_champs_specifiques_ia: {
        Args: { p_cat_fille: string; p_cat_mere: string; p_champs: Json }
        Returns: string
      }
      formater_champs_specifiques_texte: {
        Args: { p_cat_fille: string; p_cat_mere: string; p_champs: Json }
        Returns: string
      }
      get_email_dashboard: {
        Args: {
          p_limit?: number
          p_offset?: number
          p_since?: string
          p_status?: string
          p_templates?: string[]
          p_until?: string
        }
        Returns: Json
      }
      get_email_logs_for_recipient: {
        Args: {
          p_limit?: number
          p_offset?: number
          p_recipient: string
          p_since?: string
          p_status?: string
        }
        Returns: {
          created_at: string
          error_message: string
          id: string
          message_id: string
          recipient_email: string
          status: string
          template_name: string
          total_count: number
        }[]
      }
      get_kpi_quotidiens: {
        Args: { p_date: string; p_inclure_photo?: boolean }
        Returns: Json
      }
      get_prestataire_preview: {
        Args: { p_slug: string }
        Returns: {
          adresse: string | null
          categorie_fille_id: string | null
          categorie_mere_id: string | null
          champs_specifiques: Json | null
          charte_version_signee: string | null
          code_postal: string | null
          created_at: string | null
          cree_par_admin: boolean | null
          date_premiere_publication: string | null
          demande_reactivation_le: string | null
          description: string | null
          description_courte: string | null
          email_contact: string | null
          est_premium: boolean | null
          est_verifie: boolean | null
          fin_premium: string | null
          fin_visibilite_boost: string | null
          id: string | null
          latitude: number | null
          longitude: number | null
          metadonnees_seo: Json | null
          nom_commercial: string | null
          nombre_avis: number | null
          nombre_demandes: number | null
          note_flexibilite: number | null
          note_moyenne: number | null
          note_professionnalisme: number | null
          note_qualite_prestation: number | null
          note_rapport_qualite_prix: number | null
          photo_principale_url: string | null
          premier_login_le: string | null
          prix_depart: number | null
          prix_max: number | null
          region: string | null
          site_web: string | null
          slug: string | null
          statut: Database["public"]["Enums"]["statut_prestataire"] | null
          tags: string[] | null
          telephone: string | null
          updated_at: string | null
          url_facebook: string | null
          url_instagram: string | null
          url_pinterest: string | null
          url_tiktok: string | null
          urls_galerie: string[] | null
          user_id: string | null
          video_url: string | null
          ville: string | null
          zones_intervention: string[] | null
        }[]
        SetofOptions: {
          from: "*"
          to: "prestataires_public_all"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      get_prestataire_preview_by_id: {
        Args: { p_id: string }
        Returns: {
          adresse: string | null
          categorie_fille_id: string | null
          categorie_mere_id: string | null
          champs_specifiques: Json | null
          charte_version_signee: string | null
          code_postal: string | null
          created_at: string | null
          cree_par_admin: boolean | null
          date_premiere_publication: string | null
          demande_reactivation_le: string | null
          description: string | null
          description_courte: string | null
          email_contact: string | null
          est_premium: boolean | null
          est_verifie: boolean | null
          fin_premium: string | null
          fin_visibilite_boost: string | null
          id: string | null
          latitude: number | null
          longitude: number | null
          metadonnees_seo: Json | null
          nom_commercial: string | null
          nombre_avis: number | null
          nombre_demandes: number | null
          note_flexibilite: number | null
          note_moyenne: number | null
          note_professionnalisme: number | null
          note_qualite_prestation: number | null
          note_rapport_qualite_prix: number | null
          photo_principale_url: string | null
          premier_login_le: string | null
          prix_depart: number | null
          prix_max: number | null
          region: string | null
          site_web: string | null
          slug: string | null
          statut: Database["public"]["Enums"]["statut_prestataire"] | null
          tags: string[] | null
          telephone: string | null
          updated_at: string | null
          url_facebook: string | null
          url_instagram: string | null
          url_pinterest: string | null
          url_tiktok: string | null
          urls_galerie: string[] | null
          user_id: string | null
          video_url: string | null
          ville: string | null
          zones_intervention: string[] | null
        }[]
        SetofOptions: {
          from: "*"
          to: "prestataires_public_all"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      get_promo_eligibility: {
        Args: { p_prestataire_id: string }
        Returns: Json
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      heures_ouvrees_entre: {
        Args: { ts_debut: string; ts_fin: string }
        Returns: number
      }
      immutable_unaccent: { Args: { "": string }; Returns: string }
      libelle_zone_courte: { Args: { p_zi: string[] }; Returns: string }
      mark_prestataire_first_login: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      marquer_derniere_connexion: {
        Args: { p_prestataire_id: string }
        Returns: undefined
      }
      monitoring_alerte_liberer: { Args: { p_cle: string }; Returns: undefined }
      monitoring_alerte_verrou: {
        Args: { p_cle: string; p_details: Json }
        Returns: boolean
      }
      monitoring_symptomes: { Args: Record<PropertyKey, never>; Returns: Json }
      mots_etiquette: { Args: { p: string }; Returns: string[] }
      mots_intention: { Args: { p: string }; Returns: string[] }
      mots_significatifs: { Args: { p: string }; Returns: string[] }
      normaliser_cle_zone: { Args: { p_valeur: string }; Returns: string }
      normaliser_telephone: { Args: { p: string }; Returns: string }
      obtenir_telephone_prestataire: {
        Args: { p_prestataire_id: string; p_source?: Json }
        Returns: string
      }
      photos_prestataires_a_mesurer: {
        Args: { p_limite?: number; p_max_tentatives?: number }
        Returns: {
          prestataire_id: string
          reste: number
          tentatives: number
          url: string
        }[]
      }
      prerender_forcer_recapture: {
        Args: { p_perimetre: string; p_url_path?: string }
        Returns: number
      }
      prerender_orphelins: {
        Args: { p_limit?: number }
        Returns: {
          id: string
          storage_path: string
          url_path: string
        }[]
      }
      prerender_pages_indexables: {
        Args: Record<PropertyKey, never>
        Returns: {
          lastmod: string
          page_type: string
          signature: string
          source_id: string
          url_path: string
        }[]
      }
      prerender_planifier_rafraichissement: {
        Args: { p_age: string; p_limit: number }
        Returns: number
      }
      prerender_priorite_base: {
        Args: { p_source: string; p_type: string }
        Returns: number
      }
      prerender_priorite_type: { Args: { p_type: string }; Returns: number }
      prerender_reconcilier: {
        Args: { p_limit?: number; p_offset?: number }
        Returns: {
          ajoutees: number
          inchangees: number
          remises: number
          traitees: number
        }[]
      }
      prerender_snapshot_version: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      prerender_stats: {
        Args: Record<PropertyKey, never>
        Returns: {
          total_a_traiter: number
          total_file: number
          total_indexables: number
          total_orphelins: number
        }[]
      }
      prerender_verrou_autorise: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      prerender_verrou_battre: { Args: { p_chaine: string }; Returns: boolean }
      prerender_verrou_prendre: {
        Args: { p_chaine: string; p_origine: string }
        Returns: boolean
      }
      prerender_verrou_rendre: {
        Args: { p_chaine: string }
        Returns: undefined
      }
      prestataire_est_actif: { Args: { _id: string }; Returns: boolean }
      prestataires_zone_budget: {
        Args: {
          p_avec_avis?: boolean
          p_budget_max?: number
          p_budget_min?: number
          p_categorie_fille?: string
          p_categorie_mere: string
          p_ignorer_budget?: boolean
          p_ignorer_note?: boolean
          p_note_min?: number
          p_rayon_km?: number
          p_ville_lat?: number
          p_ville_lng?: number
          p_zone_region?: string
          p_zones?: string[]
        }
        Returns: {
          champs_specifiques: Json
          code_postal: string
          description_courte: string
          distance_km: number
          est_premium: boolean
          est_verifie: boolean
          id: string
          latitude: number
          longitude: number
          nom_commercial: string
          nombre_avis: number
          note_moyenne: number
          photo_principale_url: string
          prix_depart: number
          region: string
          score_tri: number
          slug: string
          tags: string[]
          taux_reponse: number
          taux_reponse_nb_demandes_90j: number
          urls_galerie: string[]
          ville: string
          zones_intervention: string[]
        }[]
      }
      purge_sessions_fiche_expirees: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      purger_historique_navigation: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      rattraper_emails_demandes: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      reactiver_prestataire_paiement: {
        Args: { p_prestataire_id: string }
        Returns: undefined
      }
      recalculer_nombre_demandes: {
        Args: { _prestataire_id: string }
        Returns: undefined
      }
      recalculer_tous_les_scores: {
        Args: { p_limit?: number; p_offset?: number }
        Returns: number
      }
      rechercher_prestataires: {
        Args: {
          p_budget_max_eur?: number
          p_categorie?: string
          p_departements?: string[]
          p_embedding_intention?: string
          p_intention_texte?: string
          p_limite?: number
          p_sous_categorie?: string
        }
        Returns: Json
      }
      reserver_quota_ia: {
        Args: { p_usage: string; p_user_id: string }
        Returns: boolean
      }
      resoudre_region_label: { Args: { p_region: string }; Returns: string }
      resoudre_zone_intervention: {
        Args: { p_valeur: string }
        Returns: string
      }
      score_classement_bruite: {
        Args: { p_id: string; p_score: number }
        Returns: number
      }
      soumettre_avis: {
        Args: {
          p_commentaire: string
          p_email?: string
          p_nom?: string
          p_note_flexibilite: number
          p_note_professionnalisme: number
          p_note_qualite_presta: number
          p_note_rapport_qualite_prix: number
          p_prestataire_id: string
          p_titre: string
        }
        Returns: string
      }
      soumettre_demande_devis: {
        Args: {
          p_budget_indicatif?: number
          p_date_evenement?: string
          p_date_precision?: string
          p_email: string
          p_lieu_evenement?: string
          p_message: string
          p_nom: string
          p_nombre_invites_rang?: string
          p_objet: Database["public"]["Enums"]["objet_demande"]
          p_prestataire_id: string
          p_source?: Json
          p_telephone: string
        }
        Returns: Json
      }
      synchroniser_taches_couple: { Args: { _uid: string }; Returns: undefined }
      valider_prestataire_migre: {
        Args: { p_prestataire_id: string }
        Returns: {
          charte_exemptee_jusqua: string
          email_contact: string
          id: string
          nom_commercial: string
          slug: string
          statut: Database["public"]["Enums"]["statut_prestataire"]
          user_id: string
        }[]
      }
    }
    Enums: {
      app_role: "client" | "prestataire" | "admin" | "super_admin"
      emplacement_boost:
        | "listing_top"
        | "listing_sidebar"
        | "accueil_coups_de_coeur"
      expediteur_type: "prestataire" | "visiteur"
      formule_abonnement: "standard" | "premium"
      motif_suspension_enum:
        | "non_paiement"
        | "admin"
        | "archive"
        | "charte_non_signee"
        | "charte_obsolete"
        | "refus_migration"
      objet_demande: "mariage" | "evenement_entreprise" | "cocktail" | "autre"
      origine_prestataire:
        | "inscription_admin"
        | "auto_inscription"
        | "migration"
      pack_boost: "5j_5eur" | "15j_12eur" | "30j_20eur"
      periodicite_abonnement: "mensuel" | "annuel"
      plan_abonnement:
        | "essai"
        | "mensuel"
        | "annuel"
        | "standard_mensuel"
        | "premium_mensuel"
        | "standard_annuel"
        | "premium_annuel"
      source_boost: "prestataire" | "admin"
      statut_abonnement:
        | "trialing"
        | "actif"
        | "en_retard"
        | "en_pause"
        | "resilie"
        | "annule"
        | "expire"
      statut_avis: "en_attente" | "valide" | "rejete"
      statut_boost: "actif" | "expire" | "rembourse"
      statut_demande:
        | "nouveau"
        | "lu"
        | "en_discussion"
        | "devis_envoye"
        | "accepte"
        | "refuse"
        | "archive"
      statut_prestataire:
        | "brouillon"
        | "en_attente"
        | "a_corriger"
        | "actif"
        | "suspendu"
        | "archive"
        | "pre_inscrit"
        | "a_completer"
        | "validee"
        | "resilie_expire"
      type_champ:
        | "texte"
        | "nombre"
        | "booleen"
        | "liste"
        | "date"
        | "multi_choix"
      type_notification:
        | "nouvelle_demande"
        | "nouveau_message"
        | "avis"
        | "abonnement"
        | "boost"
        | "systeme"
      type_planificateur: "checklist" | "budget" | "invites" | "planning"
      verification_email:
        | "valid"
        | "unknown"
        | "invalid"
        | "accept_all_unverifiable"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["client", "prestataire", "admin", "super_admin"],
      emplacement_boost: [
        "listing_top",
        "listing_sidebar",
        "accueil_coups_de_coeur",
      ],
      expediteur_type: ["prestataire", "visiteur"],
      formule_abonnement: ["standard", "premium"],
      motif_suspension_enum: [
        "non_paiement",
        "admin",
        "archive",
        "charte_non_signee",
        "charte_obsolete",
        "refus_migration",
      ],
      objet_demande: ["mariage", "evenement_entreprise", "cocktail", "autre"],
      origine_prestataire: [
        "inscription_admin",
        "auto_inscription",
        "migration",
      ],
      pack_boost: ["5j_5eur", "15j_12eur", "30j_20eur"],
      periodicite_abonnement: ["mensuel", "annuel"],
      plan_abonnement: [
        "essai",
        "mensuel",
        "annuel",
        "standard_mensuel",
        "premium_mensuel",
        "standard_annuel",
        "premium_annuel",
      ],
      source_boost: ["prestataire", "admin"],
      statut_abonnement: [
        "trialing",
        "actif",
        "en_retard",
        "en_pause",
        "resilie",
        "annule",
        "expire",
      ],
      statut_avis: ["en_attente", "valide", "rejete"],
      statut_boost: ["actif", "expire", "rembourse"],
      statut_demande: [
        "nouveau",
        "lu",
        "en_discussion",
        "devis_envoye",
        "accepte",
        "refuse",
        "archive",
      ],
      statut_prestataire: [
        "brouillon",
        "en_attente",
        "a_corriger",
        "actif",
        "suspendu",
        "archive",
        "pre_inscrit",
        "a_completer",
        "validee",
        "resilie_expire",
      ],
      type_champ: [
        "texte",
        "nombre",
        "booleen",
        "liste",
        "date",
        "multi_choix",
      ],
      type_notification: [
        "nouvelle_demande",
        "nouveau_message",
        "avis",
        "abonnement",
        "boost",
        "systeme",
      ],
      type_planificateur: ["checklist", "budget", "invites", "planning"],
      verification_email: [
        "valid",
        "unknown",
        "invalid",
        "accept_all_unverifiable",
      ],
    },
  },
} as const
