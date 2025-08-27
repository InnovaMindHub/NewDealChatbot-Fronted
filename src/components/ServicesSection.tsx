import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Building2, User, Users } from "lucide-react";

const ServicesSection = () => {
  const services = [
    {
      title: "ESPACE EMPLOYEUR",
      description: "On entend par employeur « toute personne physique ou morale, publique ou privée ayant à son service, moyennant rémunération, une ou plusieurs personnes.",
      icon: Building2,
      color: "css-orange",
      link: "/employeur"
    },
    {
      title: "ESPACE SALARIÉ", 
      description: "Le salarié est une personne qui s'engage à exécuter un travail, à temps plein ou à temps partiel, pour le compte d'un employeur, en contrepartie d'un salaire ou d'un traitement",
      icon: User,
      color: "css-blue",
      link: "/salarie"
    },
    {
      title: "ESPACE ALLOCATAIRE",
      description: "Les allocataires des Caisses d'Allocations Familiales sont les personnes qui perçoivent au moins une allocation en regard de leur situation familiale et/ou monétaire.",
      icon: Users,
      color: "css-red", 
      link: "/allocataire"
    }
  ];

  return (
    <section className="py-20 bg-gray-50">
      <div className="container mx-auto px-4">
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {services.map((service, index) => {
            const Icon = service.icon;
            return (
              <Card key={index} className="group hover:shadow-xl transition-all duration-300 border-0 shadow-lg">
                <CardHeader className="text-center pb-6">
                  <div className={`mx-auto w-16 h-16 rounded-full bg-${service.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                    <Icon className="h-8 w-8 text-white" />
                  </div>
                  <CardTitle className="text-xl font-bold text-gray-900">
                    {service.title}
                  </CardTitle>
                </CardHeader>
                <CardContent className="text-center space-y-6">
                  <CardDescription className="text-gray-600 leading-relaxed">
                    {service.description}
                  </CardDescription>
                  <Button 
                    className={`w-full bg-${service.color} hover:bg-${service.color}-dark text-white`}
                  >
                    ACCÉDER
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default ServicesSection;