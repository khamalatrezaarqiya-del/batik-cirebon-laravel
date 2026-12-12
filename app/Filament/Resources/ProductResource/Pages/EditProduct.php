<?php

namespace App\Filament\Resources\ProductResource\Pages;

use App\Filament\Resources\ProductResource;
use Filament\Actions;
use Filament\Resources\Pages\EditRecord;

class EditProduct extends EditRecord
{
    protected static string $resource = ProductResource::class;

    protected function mutateFormDataBeforeFill(array $data): array
    {
        if (is_array($data['variants'] ?? null)) {
            $data['variants'] = array_map(function ($item) {
                if (! is_array($item)) {
                    return $item;
                }
                $item['photos'] = filled($item['foto'] ?? null) ? [$item['foto']] : [];

                return $item;
            }, array_values($data['variants']));
        }

        return $data;
    }

    protected function mutateFormDataBeforeSave(array $data): array
    {
        return ProductResource::mergeBulkVariantPhotos($data);
    }

    protected function getHeaderActions(): array
    {
        return [
            Actions\DeleteAction::make(),
        ];
    }
}
