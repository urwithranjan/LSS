lssMvcApp.controllerProvider.register("MatterProcessingLawFirmCtrl", ['$scope', 'commonLssService', '$http', '$stateParams', '$state', function ($scope, commonLssService, $http, $stateParams, $state) {
    updateTokens();
    commonLssService.setTitle("LF LMM Config Options X");
    var _envid = localStorageService.get("userProfileData").EnvId;
    var EmployeeId = localStorageService.get("userProfileData").EmployeeId;
    $scope.Labels = commonLssService.getCurrentLabels();
    var preventAction = false;

    $scope.MatterProcessingLawFirmGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('Law Firm Matter Processing Options Grid Export', 'MatterProcessingLawFirmGrid'));
    $scope.MatterProcessingLawFirmGridOptionsData = new kendo.data.DataSource({
        type: "json",
        transport: {
            parameterMap: function (options, operation) {
                if (operation !== "read" && options.models) {
                    return { models: kendo.stringify(options.models) };
                }
            },
            read: function (options) {
                $.ajax({
                    url: SelectMatterProcessingOptionsLawFirmAPI,
                    dataType: "json",
                    data: {
                        envId: _envid
                    },
                    async: false,
                    cache: false,
                    success: function (result) {
                        options.success(result);
                    },
                    error: function (result) {
                    }
                });
            },
            update: function (options) {
                preventAction = false;
                EditSystemProcessingOption(options.data);
            },
            create: function (options) {
                preventAction = false;
                InsertSystemProcessingOption(options.data);
            },
        },
        schema: {
            model: {
                id: "FirmId",
                fields: {
                    FirmId: { editable: false, nullable: false }, 
                    FIRM: { validation: { required: true }, defaultValue: { index: 0 }, nullable: false },
                    PlanInd: { defaultValue: "N" },
                    StaffInd: { defaultValue: "N" },
                    BudgetInd: { defaultValue: "N" }
                }
            }
        },
        pageSize: $scope.MatterProcessingLawFirmGridOptions.pageable.pageSize,
        requestStart: function (e) {
            if (preventAction) {
                e.preventDefault();
            }
        }
    });

    $scope.MatterProcessingLawFirmGridOptions.dataSource = $scope.MatterProcessingLawFirmGridOptionsData;
    $scope.MatterProcessingLawFirmGridOptions.resizable = true;

    $scope.MatterProcessingLawFirmGridOptions.columns = [
        {
            command: [{ name: "edit", text: { edit: " ", cancel: " ", update: " " } }, { name: "Delete", text: "", imageClass: "k-icon k-delete", click: deleteItem }],
            width: "10%"
        },
        {
            field: "FIRM.LawFirm", title: 'Firm Name', editor: CompanyNameDropDownEditor, template: "#=FIRM.LawFirm#",
            headerAttributes: { style: "white-space: normal;" },
            width: "60%",
        },
        {
            field: "PlanInd", title: 'Planning Required',
            width: "10%",
            headerAttributes: { style: "white-space: normal; min-width: 140px" },
            editor: "<label><input name='PlanInd' type='radio' checked data-bind='checked:PlanInd' ng-model='PlanInd' value='Y'>&nbsp;Yes&nbsp;</label>"
                + "<label><input name='PlanInd' type='radio' data-bind='checked:PlanInd' ng-model='PlanInd' value='N'>&nbsp;No&nbsp;</label>"
        },
        {
            field: "StaffInd", title: 'Staffing Required',
            width: "10%",
            headerAttributes: { style: "white-space: normal" },
            editor: "<label><input name='StaffInd' type='radio' data-bind='checked:StaffInd' value='Y'>&nbsp;Yes&nbsp;</label>"
                + "<label><input name='StaffInd' type='radio' data-bind='checked:StaffInd' value='N'>&nbsp;No&nbsp;</label>"
        },
        {
            field: "BudgetInd", title: 'Budget Required',
            width: "10%",
            headerAttributes: { style: "white-space: normal" },
            editor: "<label><input name='BudgetInd' type='radio' data-bind='checked:BudgetInd' value='Y'>&nbsp;Yes&nbsp;</label>"
                + "<label><input name='BudgetInd' type='radio' data-bind='checked:BudgetInd' value='N'>&nbsp;No&nbsp;</label>"
        }
    ];

    $scope.MatterProcessingLawFirmGridOptions.toolbar = [{ name: "create", text: "", imageClass: "fa fa-plus-circle fa-2x fade1" }];
    $scope.MatterProcessingLawFirmGridOptions.autobind = true;
    $scope.MatterProcessingLawFirmGridOptions.editable = { mode: "inline", confirmation: false };

    function InsertSystemProcessingOption(options) {
        var FirmID = $("#VendorId").data("kendoComboBox").value();
        $.ajax({
            url: InsertMatterProcessingLawFirmConfigAPI,
            dataType: "json",
            data: {
                EnvId: _envid,
                FirmId: FirmID,
                PlanInd: options.PlanInd,
                StaffInd: options.StaffInd,
                BudgetInd: options.BudgetInd,
                EmployeeId: EmployeeId
            },
            async: false,
            cache: false,
            success: function (result) {
                var grid = $("#MatterProcessingLawFirmGrid").data("kendoGrid");
                grid.dataSource.read();
            },
            error: function (result) {
                var FirmName = $("#VendorId").data("kendoComboBox").text();
                if (result.responseText.indexOf("UK_MPOLF") !== -1 || result.responseText.indexOf("MATTER_PROCESSING_OPTIONS_LAW_FIRM") !== -1) {
                    bootbox.alert({
                        message: FirmName + " already exists in the System Processing Law Firm Configuration list. Please select another Firm.",
                        title: "Error"
                    });
                }
            }
        });
    }

    function EditSystemProcessingOption(options) {
        $.ajax({
            url: UpdateMatterProcessingLawFirmConfigAPI,
            dataType: "json",
            data: {
                EnvId: _envid,
                FirmId: options.FirmId,
                PlanInd: options.PlanInd,
                StaffInd: options.StaffInd,
                BudgetInd: options.BudgetInd,
                EmpId: EmployeeId
            },
            async: false,
            cache: false,
            success: function (result) {
                var grid = $("#MatterProcessingLawFirmGrid").data("kendoGrid");
                grid.dataSource.read();
            },
            error: function (result) {
            }
        });
    }

    function deleteItem(e) {
        if (e) e.preventDefault();
        var dataItem = this.dataItem($(e.currentTarget).closest("tr"));
        bootbox.dialog({
            message: "Are you sure you want to delete the matter processing options for Firm: " + dataItem.FirmName + "?",
            title: 'Alert',
            buttons: {
                Yes: {
                    label: $scope.Labels.Yes,
                    callback: function () {
                        $.ajax({
                            url: DeleteMatterProcessingLawFirmConfigAPI,
                            data: {
                                EnvId: _envid,
                                FirmId: dataItem.FirmId,
                                EmployeeId: EmployeeId
                            },
                            async: false,
                            cache: false,
                            success: function (result) {
                                var grid = $("#MatterProcessingLawFirmGrid").data("kendoGrid")
                                grid.dataSource.read();
                            },
                            error: function (result) {
                                result;
                            }
                        });
                    }
                },
                No: {
                    label: $scope.Labels.No,
                    callback: function () { }
                }
            }
        });
    }

    $scope.MatterProcessingLawFirmGridOptions.cancel = function (e) {
        preventAction = false;
    }

    $scope.MatterProcessingLawFirmGridOptions.dataBound = function (e) {
        commonLssService.CheckGrid('Law Firm Matter Processing Options Grid Export', 'MatterProcessingLawFirmGrid');
        preventAction = false;
        var grid = $('#MatterProcessingLawFirmGrid').data('kendoGrid');
        $.each(grid.columns, function (index, element) {
            grid.autoFitColumn(index);
        });
    }

    $scope.MatterProcessingLawFirmGridOptions.edit = function (e) {
        preventAction = true;
        if (e.model.isNew() == false) {
            var dropdownlist = $("#VendorId").data("kendoComboBox");
            dropdownlist.enable(false);
        }
        else {
            var dropdownlist = $("#VendorId").data("kendoComboBox");
            dropdownlist.select(0);
        }
    }

    function CompanyNameDropDownEditor(container, options) {
        var CompanyNameDatasouce = null;
        $.ajax({
            url: getVendorsAPI,
            dataType: "json",
            data: {
                envId: localStorageService.get("userProfileData").EnvId,
                compId: localStorageService.get("userProfileData").CompanyId,
                compType: localStorageService.get("userProfileData").CompanyTypeCode
            },
            async: false,
            cache: false,
            success: function (result) {
                CompanyNameDatasouce = result;
            },
            error: function (result) {
            }
        });

        $scope.CompanyNameDatasouce = new kendo.data.DataSource({
            type: "json",
            data: CompanyNameDatasouce
        });

        $('<input id="VendorId"  name="VendorId"   data-bind="value:' + options.field + '"/>')
            .appendTo(container)
            .kendoComboBox({ autoBind: true, dataSource: $scope.CompanyNameDatasouce, dataTextField: "VendorName", dataValueField: "VendorId", });
    }
}]);
