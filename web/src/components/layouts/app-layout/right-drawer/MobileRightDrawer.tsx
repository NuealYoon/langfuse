import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from "@/src/components/ui/drawer";
import { useSupportDrawer } from "@/src/features/support-chat/SupportDrawerProvider";
import { SupportDrawer } from "@/src/features/support-chat/SupportDrawer";
import { useV4MigrationPanel } from "@/src/features/v4-migration/V4MigrationPanelProvider";
import { V4MigrationPanel } from "@/src/features/v4-migration/V4MigrationPanel";
import { useV4MigrationTitle } from "@/src/features/v4-migration/V4MigrationContent";

export function MobileRightDrawer() {
  const { open: supportOpen, setOpen: setSupportOpen } = useSupportDrawer();
  const { open: migrationOpen, setOpen: setMigrationOpen } =
    useV4MigrationPanel();
  const migrationTitle = useV4MigrationTitle();

  return (
    <>
      <Drawer
        open={supportOpen}
        onOpenChange={(open) => {
          if (!open) {
            setSupportOpen(false);
          }
        }}
        forceDirection="bottom"
      >
        <DrawerContent id="support-drawer" size="full">
          <DrawerHeader className="p-0 text-left">
            <div className="flex w-full items-center justify-center pt-3">
              <div className="bg-muted h-2 w-20 rounded-full" />
            </div>
            {/* sr-only for screen readers and accessibility */}
            <DrawerTitle className="sr-only">도움</DrawerTitle>
            <DrawerDescription className="sr-only">
              궁금한 것을 푸는 데 도움이 되는 자료와 방법입니다.
            </DrawerDescription>
          </DrawerHeader>
          <SupportDrawer
            showCloseButton={false}
            className="min-h-0 pb-[max(0.75rem,env(safe-area-inset-bottom,0px))]"
          />
        </DrawerContent>
      </Drawer>

      <Drawer
        open={migrationOpen}
        onOpenChange={(open) => {
          if (!open) {
            setMigrationOpen(false);
          }
        }}
        forceDirection="bottom"
      >
        <DrawerContent id="v4-migration-drawer" size="full">
          <DrawerHeader className="p-0 text-left">
            <div className="flex w-full items-center justify-center pt-3">
              <div className="bg-muted h-2 w-20 rounded-full" />
            </div>
            {/* sr-only for screen readers and accessibility */}
            <DrawerTitle className="sr-only">{migrationTitle}</DrawerTitle>
            <DrawerDescription className="sr-only">
              Langfuse v4와 앞으로 없어질 기능에 맞추기 위해 할 일입니다.
            </DrawerDescription>
          </DrawerHeader>
          <V4MigrationPanel
            showCloseButton={false}
            className="min-h-0 pb-[max(0.75rem,env(safe-area-inset-bottom,0px))]"
          />
        </DrawerContent>
      </Drawer>
    </>
  );
}
