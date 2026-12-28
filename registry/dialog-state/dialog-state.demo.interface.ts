export interface IDemoContact {
  id: string;
  name: string;
}

export interface IContactFormProps {
  contact: IDemoContact | undefined;
  onSave: (name: string) => void;
  onSaveAndNew: (name: string) => void;
}
