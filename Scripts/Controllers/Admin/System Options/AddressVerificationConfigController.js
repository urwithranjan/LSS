(function () {
    'use strict';
    lssMvcApp.controllerProvider.register('AddressVerifyConfigCtrl', AddressVerifyConfigCtrl);
    AddressVerifyConfigCtrl.$inject = ['$scope', 'commonLssService', '$stateParams', '$state'];
    var preventAction = false;
    function AddressVerifyConfigCtrl($scope, commonLssService, $stateParams, $state) {
        updateTokens();

        commonLssService.setTitle("Address Verification Config");

        var _envid = localStorageService.get("userProfileData").EnvId;
        var Empid = localStorageService.get("userProfileData").EmployeeId;
        var msgTitle = 'Legal Solutions Suite';

        //**********************************************************************************
        // API Providers - START

        $scope.APIProvidersGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('API Providers Grid Export', 'APIProvidersGrid'));// load Report
        $scope.LoadAPIProvidersGrid = new kendo.data.DataSource({
            type: "json",
            transport: {
                read: function (options) {
                    $.ajax({
                        url: getAddressVerifyAPIProvidersAPI,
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
                    $.ajax({
                        url: updateAddressVerifyAPIProvidersAPI,
                        dataType: "json",
                        data: {
                            Envid: _envid,
                            APIProviderId: options.data.APIProviderId,
                            APIProviderName: options.data.APIProviderName,
                            APIBaseUrl: options.data.APIBaseUrl,
                            empId: Empid
                        },
                        async: false,
                        cache: false,
                        success: function (result) {
                            var grid = $("#APIProvidersGrid").data("kendoGrid");
                            grid.dataSource.read();

                        },
                        error: function (result) {

                        }
                    });
                },
                create: function (options) {
                    preventAction = false;
                    $.ajax({
                        url: insertAddressVerifyAPIProvidersAPI,
                        dataType: "json",
                        data: {
                            Envid: _envid,
                            APIProviderName: options.data.APIProviderName,
                            APIBaseUrl: options.data.APIBaseUrl,
                            empId: Empid
                        },
                        async: false,
                        cache: false,
                        success: function (result) {
                            var grid = $("#APIProvidersGrid").data("kendoGrid");
                            grid.dataSource.read();

                        },
                        error: function (result) {

                        }
                    });

                },
            },
            pageSize: $scope.APIProvidersGridOptions.pageable.pageSize,
            requestStart: function (e) {
                if (preventAction) {
                    e.preventDefault();
                }
            },
            schema: {
                model: {
                    id: "APIProviderId",
                    fields: {
                        APIProviderId: { editable: false, nullable: false, hidden: true },
                        APIProviderName: { editable: true, nullable: false },
                        APIBaseUrl: { editable: true, nullable: false },
                    }
                }
            }
        });
        $scope.APIProvidersGridOptions.dataSource = $scope.LoadAPIProvidersGrid;

        $scope.APIProvidersGridOptions.columns = [{ field: "APIProviderName", title: 'API Provider Name', editor: APIProviderNameEditor },
                                                       { field: "APIBaseUrl", title: 'API Base Url', editor: APIBaseUrlEditor },
                                                        {
                                                            command: [{ name: "edit", text: { edit: " ", cancel: " ", update: " " } },
                                                         {
                                                             name: "Delete", text: "", imageClass: "k-icon k-delete",
                                                             click: function (e) {
                                                                 e.preventDefault(e);
                                                                 e.stopPropagation(e);
                                                                 var selectedrow = $(e.currentTarget).closest("td").closest("tr");
                                                                 var dataItem = $('#APIProvidersGrid').data('kendoGrid').dataItem(selectedrow);
                                                                 bootbox.dialog({
                                                                     message: 'Are you sure you want to delete?',
                                                                     title: msgTitle,
                                                                     buttons: {
                                                                         Yes: {
                                                                             label: "Yes",
                                                                             callback: function () {
                                                                                 $.ajax({
                                                                                     url: deleteAddressVerifyAPIProvidersAPI,
                                                                                     dataType: "json",
                                                                                     data: {
                                                                                         Envid: _envid,
                                                                                         APIProviderId: dataItem.APIProviderId
                                                                                     },
                                                                                     async: false,
                                                                                     cache: false,
                                                                                     success: function (result) {
                                                                                         var grid = $("#APIProvidersGrid").data("kendoGrid");
                                                                                         grid.dataSource.read();
                                                                                     },
                                                                                     error: function (result) {
                                                                                     }
                                                                                 });
                                                                             }
                                                                         },
                                                                         NO: {
                                                                             label: "No"
                                                                         }
                                                                     }
                                                                 });

                                                             }
                                                         }
                                                            ]
                                                        }
        ];

        $scope.APIProvidersGridOptions.autoBind = true;
        $scope.APIProvidersGridOptions.editable = {
            mode: 'inline',
            confirmation: false,
            create: true,
        };

        $scope.APIProvidersGridOptions.toolbar = [{ name: "create", text: "", imageClass: "fa fa-plus-circle fa-2x fade1" }];

        $scope.APIProvidersGridOptions.edit = function (e) {
            preventAction = true;
            e.container.parent().find('.k-window-title').text(e.model.isNew() ? "Add" : "Edit")
        }

        $scope.APIProvidersGridOptions.dataBound = function (e) {
            commonLssService.CheckGrid('API Providers Grid Export', 'APIProvidersGrid');
            preventAction = false;
        }

        $scope.APIProvidersGridOptions.cancel = function (e) {
            preventAction = false;
        }

        function APIProviderNameEditor(container, options) {
            $('<input type ="text" name="APIProviderName" required  class="k-input k-textbox" style="width: 60%;" data-text-field="APIProviderName" data-required-msg="API Provider cannot be blank" data-value-field="APIProviderName" data-bind="value:' + options.field + '"/>')
              .appendTo(container)
        }

        function APIBaseUrlEditor(container, options) {
            $('<input type ="text" name="APIBaseUrl" required  class="k-input k-textbox" style="width: 100%;" data-text-field="APIBaseUrl" data-required-msg="API Base Url cannot be blank" data-value-field="APIBaseUrl" data-bind="value:' + options.field + '"/>')
              .appendTo(container)
        }

        // API Providers - END
        //**********************************************************************************
        // Address Verify API Config - START

        $scope.AddressAPIConfigGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('Address API Config Grid Export', 'AddressAPIConfigGrid'));// load Report
        $scope.LoadAddressAPIConfigGrid = new kendo.data.DataSource({
            type: "json",
            transport: {
                read: function (options) {
                    $.ajax({
                        url: getAddressVerifyAPIConfigAPI,
                        dataType: "json",
                        data: {
                            envId: _envid,
                        },
                        async: false,
                        cache: false,
                        success: function (result) {
                            for (var i = 0; i < result.length; i++) {
                                result[i].IsVerificationEnabled = (result[i].IsVerificationEnabled ? "Yes" : "No");
                                result[i].IsLogEnabled = (result[i].IsLogEnabled ? "Yes" : "No");
                                result[i].ShowCustomResultDesc = (result[i].ShowCustomResultDesc ? "Yes" : "No");
                            }
                            options.success(result);
                        },
                        error: function (result) {

                        }
                    });
                },
                update: function (options) {
                    preventAction = false;
                    $.ajax({
                        url: updateAddressVerifyAPIConfigAPI,
                        dataType: "json",
                        data: {
                            Envid: _envid,
                            AddressVerifyConfigId: options.data.AddressVerifyConfigId,
                            APIProviderId: options.data.APIProviderId,
                            //ClaimsProductCode: options.data.ClaimsProductCode,
                            APILicenseKey: options.data.APILicenseKey,
                            APIResponseType: options.data.APIResponseType,
                            IsVerificationEnabled: (options.data.IsVerificationEnabled === "Yes" ? true : false),
                            //VerificationType: options.data.VerificationType,
                            IsLogEnabled: (options.data.IsLogEnabled === "Yes" ? true : false),
                            ShowCustomResultDesc: (options.data.ShowCustomResultDesc === "Yes" ? true : false),
                            empId: Empid
                        },
                        async: false,
                        cache: false,
                        success: function (result) {
                            var grid = $("#AddressAPIConfigGrid").data("kendoGrid");
                            grid.dataSource.read();

                        },
                        error: function (result) {

                        }
                    });
                },
                create: function (options) {
                    preventAction = false;
                    $.ajax({
                        url: insertAddressVerifyAPIConfigAPI,
                        dataType: "json",
                        data: {
                            Envid: _envid,
                            APIProviderId: $scope.APIProviderId,
                            //ClaimsProductCode: options.data.ClaimsProductCode,
                            APILicenseKey: options.data.APILicenseKey,
                            APIResponseType: options.data.APIResponseType,
                            IsVerificationEnabled: (options.data.IsVerificationEnabled === "Yes" ? true : false),
                            //VerificationType: options.data.VerificationType,
                            IsLogEnabled: (options.data.IsLogEnabled === "Yes" ? true : false),
                            ShowCustomResultDesc: (options.data.ShowCustomResultDesc === "Yes" ? true : false),
                            empId: Empid
                        },
                        async: false,
                        cache: false,
                        success: function (result) {
                            var grid = $("#AddressAPIConfigGrid").data("kendoGrid");
                            grid.dataSource.read();

                        },
                        error: function (result) {

                        }
                    });

                },
            },
            pageSize: $scope.AddressAPIConfigGridOptions.pageable.pageSize,
            requestStart: function (e) {
                if (preventAction) {
                    e.preventDefault();
                }
            },
            schema: {
                model: {
                    id: "AddressVerifyConfigId",
                    fields: {
                        AddressVerifyConfigId: { editable: false, nullable: false, hidden: true },
                        APIProviderId: { editable: false, nullable: false, hidden: true },
                        APIProviderName: { editable: true, nullable: false },
                        //ClaimsProductCode: { editable: false, nullable: false, hidden: true },
                        APILicenseKey: { editable: true, nullable: false },
                        APIResponseType: { editable: true, nullable: false },
                        IsVerificationEnabled: { editable: true, nullable: false },
                        //VerificationType: { editable: true, nullable: false },
                        IsLogEnabled: { editable: true, nullable: false },
                        ShowCustomResultDesc: { editable: true, nullable: false },

                    }
                }
            }
        });
        $scope.AddressAPIConfigGridOptions.dataSource = $scope.LoadAddressAPIConfigGrid;

        $scope.AddressAPIConfigGridOptions.columns = [{ field: "APIProviderName", title: 'API Provider Name', editor: APIProviderSelectEditor },
                                                       //{ field: "ClaimsProductCode", title: 'Claims Product Code', editor: APIBaseUrlEditor },
                                                       { field: "APILicenseKey", title: 'License Key', editor: LicenseKeyEditor },
                                                       { field: "APIResponseType", title: 'Response Type', editor: ResponseTypeEditor },
                                                       { field: "IsVerificationEnabled", title: 'Enable Verification', editor: IsVerificationEnabledEditor },
                                                       //{ field: "VerificationType", title: 'Verification Type', editor: VerificationTypeEditor },
                                                       { field: "IsLogEnabled", title: 'Enable Log', editor: IsLogEnabledEditor },
                                                       { field: "ShowCustomResultDesc", title: 'Show Custom Message', editor: ShowCustomResultDescEditor },
                                                        {
                                                            command: [{ name: "edit", text: { edit: " ", cancel: " ", update: " " } },
                                                         {
                                                             name: "Delete", text: "", imageClass: "k-icon k-delete",
                                                             click: function (e) {
                                                                 e.preventDefault(e);
                                                                 e.stopPropagation(e);
                                                                 var selectedrow = $(e.currentTarget).closest("td").closest("tr");
                                                                 var dataItem = $('#AddressAPIConfigGrid').data('kendoGrid').dataItem(selectedrow);
                                                                 bootbox.dialog({
                                                                     message: 'Are you sure you want to delete?',
                                                                     title: msgTitle,
                                                                     buttons: {
                                                                         Yes: {
                                                                             label: "Yes",
                                                                             callback: function () {
                                                                                 $.ajax({
                                                                                     url: deleteAddressVerifyAPIConfigAPI,
                                                                                     dataType: "json",
                                                                                     data: {
                                                                                         Envid: _envid,
                                                                                         AddressVerifyConfigId: dataItem.AddressVerifyConfigId
                                                                                     },
                                                                                     async: false,
                                                                                     cache: false,
                                                                                     success: function (result) {
                                                                                         var grid = $("#AddressAPIConfigGrid").data("kendoGrid");
                                                                                         grid.dataSource.read();
                                                                                     },
                                                                                     error: function (result) {
                                                                                     }
                                                                                 });
                                                                             }
                                                                         },
                                                                         NO: {
                                                                             label: "No"
                                                                         }
                                                                     }
                                                                 });

                                                             }
                                                         }
                                                            ]
                                                        }
        ];

        $scope.AddressAPIConfigGridOptions.autoBind = true;
        $scope.AddressAPIConfigGridOptions.editable = {
            mode: 'inline',
            confirmation: false,
            create: true,
        };

        $scope.AddressAPIConfigGridOptions.toolbar = [{ name: "create", text: "", imageClass: "fa fa-plus-circle fa-2x fade1" }];

        $scope.AddressAPIConfigGridOptions.edit = function (e) {
            preventAction = true;
            e.container.parent().find('.k-window-title').text(e.model.isNew() ? "Add" : "Edit")
        }

        $scope.AddressAPIConfigGridOptions.dataBound = function (e) {
            commonLssService.CheckGrid('Address API Config Grid Export', 'AddressAPIConfigGrid');
            preventAction = false;
        }

        $scope.AddressAPIConfigGridOptions.cancel = function (e) {
            preventAction = false;
        }

        function APIProviderSelectEditor(container, options) {
            var valueToSelect = options.model.APIProviderId;
            var APIProviderDatasource = null;
            $.ajax({
                url: getAddressVerifyAPIProvidersAPI,
                dataType: "json",
                data: {
                    envId: _envid,
                },
                async: false,
                cache: false,
                success: function (result) {
                    APIProviderDatasource = result;
                },
                error: function (result) {
                }
            });

            $scope.APIProviderDS = new kendo.data.DataSource({
                type: "json",
                data: APIProviderDatasource
            });

            $('<input id="APIProviderName" name="APIProviderName"  data-bind="value:' + options.field + '"/>')
                .appendTo(container)
                .kendoDropDownList({
                    autoBind: true,
                    placeholder: 'Select',
                    dataSource: $scope.APIProviderDS,
                    dataTextField: "APIProviderName",
                    dataValueField: "APIProviderId",
                    change: onChange,
                    dataBound: function (e) {
                        setTimeout(function () {
                            $('#APIProviderName').data('kendoDropDownList').select(function (dataItem) {
                                return dataItem.APIProviderId === valueToSelect;
                            });
                        });
                    }
                });
            if (options.model.APIProviderId === "") {
                $("#APIProviderName").data("kendoDropDownList").select(0);
            }
        }

        function onChange(e) {
            var APIProviderName = $("#APIProviderName").data("kendoDropDownList");
            if (APIProviderName !== undefined && APIProviderName !== null)
                $scope.APIProviderId = APIProviderName.value();
        }

        function LicenseKeyEditor(container, options) {
            $('<input type ="text" name="APILicenseKey" required  class="k-input k-textbox" style="width: 100%;" data-text-field="APILicenseKey" data-required-msg="License key cannot be blank" data-value-field="APILicenseKey" data-bind="value:' + options.field + '"/>')
              .appendTo(container)
        }

        function ResponseTypeEditor(container, options) {
            if (options.model.APIResponseType == "") {
                options.model.APIResponseType = "JSON";
            }
            $('<label class="label-tmpl-radio">' +
                            '<label style=\"font-weight: 500 !important;\"><input name="APIResponseType" id="1" type="radio" ng-Active="APIResponseType" value="JSON" />JSON</label>&nbsp;&nbsp;&nbsp;' +
                            '<label style=\"font-weight: 500 !important;\"><input name="APIResponseType" id="2" type="radio" ng-model="APIResponseType" ng-disabled="true" value="XML"  />XML</label>' +
                        '</label>')
                .appendTo(container);
        }

        function IsVerificationEnabledEditor(container, options) {
            if (options.model.IsVerificationEnabled == "") {
                options.model.IsVerificationEnabled = "No";
            }
            $('<label class="label-tmpl-radio">' +
                            '<label style=\"font-weight: 500 !important;\"><input name="IsVerificationEnabled" id="Y" type="radio" ng-Active="IsVerificationEnabled" value="Yes" />Yes</label>&nbsp;&nbsp;&nbsp;' +
                            '<label style=\"font-weight: 500 !important;\"><input name="IsVerificationEnabled" id="N" type="radio" ng-model="IsVerificationEnabled" value="No"  />No</label>' +
                        '</label>')
                .appendTo(container);
        }

        function VerificationTypeEditor(container, options) {
            if (options.model.VerificationType == "") {
                options.model.VerificationType = "A";
            }
            $('<label class="label-tmpl-radio">' +
                            '<label style=\"font-weight: 500 !important;\"><input name="VerificationType" id="A" type="radio" ng-Active="VerificationType" value="A" />Add</label>&nbsp;&nbsp;&nbsp;' +
                            '<label style=\"font-weight: 500 !important;\"><input name="VerificationType" id="U" type="radio" ng-model="VerificationType" value="U"  />Add/Update</label>' +
                        '</label>')
                .appendTo(container);
        }

        function IsLogEnabledEditor(container, options) {
            if (options.model.IsLogEnabled == "") {
                options.model.IsLogEnabled = "No";
            }
            $('<label class="label-tmpl-radio">' +
                            '<label style=\"font-weight: 500 !important;\"><input name="IsLogEnabled" id="Y" type="radio" ng-Active="IsLogEnabled" value="Yes" />Yes</label>&nbsp;&nbsp;&nbsp;' +
                            '<label style=\"font-weight: 500 !important;\"><input name="IsLogEnabled" id="N" type="radio" ng-model="IsLogEnabled" value="No"  />No</label>' +
                        '</label>')
                .appendTo(container);
        }

        function ShowCustomResultDescEditor(container, options) {
            if (options.model.ShowCustomResultDesc == "") {
                options.model.ShowCustomResultDesc = "No";
            }
            $('<label class="label-tmpl-radio">' +
                            '<label style=\"font-weight: 500 !important;\"><input name="ShowCustomResultDesc" id="Y" type="radio" ng-model="ShowCustomResultDesc" value="Yes" />Yes</label>&nbsp;&nbsp;&nbsp;' +
                            '<label style=\"font-weight: 500 !important;\"><input name="ShowCustomResultDesc" id="N" type="radio" ng-Active="ShowCustomResultDesc" value="No"  />No</label>' +
                        '</label>')
                .appendTo(container);
        }

        // Address Verify API Config - END
        //**********************************************************************************
        // API RESULTCODE MAPPING - START

        $scope.APIResultCodeGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('API ResultCode Grid Export', 'APIResultCodeGrid'));// load Report
        $scope.LoadAPIResultCodeGrid = new kendo.data.DataSource({
            type: "json",
            transport: {
                read: function (options) {
                    $.ajax({
                        url: getAddressVerifyResultCodeAPI,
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
                    $.ajax({
                        url: updateAddressVerifyResultCodeAPI,
                        dataType: "json",
                        data: {
                            Envid: _envid,
                            ResultCodeId: options.data.ResultCodeId,
                            APIProviderId: options.data.APIProviderId,
                            ResultCode: options.data.ResultCode,
                            OriginalShortDesc: options.data.OriginalShortDesc,
                            OriginalLongDesc: options.data.OriginalLongDesc,
                            CustomShortDesc: options.data.CustomShortDesc,
                            CustomLongDesc: options.data.CustomLongDesc,
                            empId: Empid
                        },
                        async: false,
                        cache: false,
                        success: function (result) {
                            var grid = $("#APIResultCodeGrid").data("kendoGrid");
                            grid.dataSource.read();

                        },
                        error: function (result) {

                        }
                    });
                },
                create: function (options) {
                    preventAction = false;
                    $.ajax({
                        url: insertAddressVerifyResultCodeAPI,
                        dataType: "json",
                        data: {
                            Envid: _envid,
                            APIProviderId: $scope.APIProviderId,
                            ResultCode: options.data.ResultCode,
                            OriginalShortDesc: options.data.OriginalShortDesc,
                            OriginalLongDesc: options.data.OriginalLongDesc,
                            CustomShortDesc: options.data.CustomShortDesc,
                            CustomLongDesc: options.data.CustomLongDesc,
                            empId: Empid
                        },
                        async: false,
                        cache: false,
                        success: function (result) {
                            var grid = $("#APIResultCodeGrid").data("kendoGrid");
                            grid.dataSource.read();

                        },
                        error: function (result) {

                        }
                    });

                },
            },
            pageSize: $scope.APIResultCodeGridOptions.pageable.pageSize,
            requestStart: function (e) {
                if (preventAction) {
                    e.preventDefault();
                }
            },
            schema: {
                model: {
                    id: "ResultCodeId",
                    fields: {
                        ResultCodeId: { editable: false, nullable: false, hidden: true },
                        APIProviderName: { editable: true, nullable: false },
                        ResultCode: { editable: true, nullable: false },
                        OriginalShortDesc: { editable: true, nullable: false },
                        OriginalLongDesc: { editable: true, nullable: false },
                        CustomShortDesc: { editable: true, nullable: false },
                        CustomLongDesc: { editable: true, nullable: false },
                    }
                }
            }
        });
        $scope.APIResultCodeGridOptions.dataSource = $scope.LoadAPIResultCodeGrid;

        $scope.APIResultCodeGridOptions.columns = [{ field: "APIProviderName", title: 'API Provider Name', editor: APIProviderSelectEditor },
                                                       { field: "ResultCode", title: 'Result Code', editor: ResultCodeEditor },
                                                       { field: "OriginalShortDesc", title: 'Original Short Desc', editor: OriginalShortDescEditor },
                                                       { field: "OriginalLongDesc", title: 'Original Long Desc', editor: OriginalLongDescEditor },
                                                       { field: "CustomShortDesc", title: 'Custom Short Desc', editor: CustomShortDescEditor },
                                                       { field: "CustomLongDesc", title: 'Custom Long Desc', editor: CustomLongDescEditor },
                                                        {
                                                            command: [{ name: "edit", text: { edit: " ", cancel: " ", update: " " } },
                                                         {
                                                             name: "Delete", text: "", imageClass: "k-icon k-delete",
                                                             click: function (e) {
                                                                 e.preventDefault(e);
                                                                 e.stopPropagation(e);
                                                                 var selectedrow = $(e.currentTarget).closest("td").closest("tr");
                                                                 var dataItem = $('#APIResultCodeGrid').data('kendoGrid').dataItem(selectedrow);
                                                                 bootbox.dialog({
                                                                     message: 'Are you sure you want to delete?',
                                                                     title: msgTitle,
                                                                     buttons: {
                                                                         Yes: {
                                                                             label: "Yes",
                                                                             callback: function () {
                                                                                 $.ajax({
                                                                                     url: deleteAddressVerifyResultCodeAPI,
                                                                                     dataType: "json",
                                                                                     data: {
                                                                                         Envid: _envid,
                                                                                         ResultCodeId: dataItem.ResultCodeId
                                                                                     },
                                                                                     async: false,
                                                                                     cache: false,
                                                                                     success: function (result) {
                                                                                         var grid = $("#APIResultCodeGrid").data("kendoGrid");
                                                                                         grid.dataSource.read();
                                                                                     },
                                                                                     error: function (result) {
                                                                                     }
                                                                                 });
                                                                             }
                                                                         },
                                                                         NO: {
                                                                             label: "No"
                                                                         }
                                                                     }
                                                                 });

                                                             }
                                                         }
                                                            ]
                                                        }
        ];

        $scope.APIResultCodeGridOptions.autoBind = true;
        $scope.APIResultCodeGridOptions.editable = {
            mode: 'inline',
            confirmation: false,
            create: true,
        };

        $scope.APIResultCodeGridOptions.toolbar = [{ name: "create", text: "", imageClass: "fa fa-plus-circle fa-2x fade1" }];

        $scope.APIResultCodeGridOptions.edit = function (e) {
            preventAction = true;
            e.container.parent().find('.k-window-title').text(e.model.isNew() ? "Add" : "Edit")
        }

        $scope.APIResultCodeGridOptions.dataBound = function (e) {
            commonLssService.CheckGrid('API ResultCode Grid Export', 'APIResultCodeGrid');
            preventAction = false;
        }

        $scope.APIResultCodeGridOptions.cancel = function (e) {
            preventAction = false;
        }

        function ResultCodeEditor(container, options) {
            $('<input type ="text" name="ResultCode" required  class="k-input k-textbox" style="width: 80%;" data-text-field="ResultCode" data-required-msg="Result code cannot be blank" data-value-field="ResultCode" data-bind="value:' +options.field + '"/>')
              .appendTo(container)
        }

        function OriginalShortDescEditor(container, options) {
            $('<input type ="text" name="OriginalShortDesc" required  class="k-input k-textbox" style="width: 80%;" data-text-field="OriginalShortDesc" data-required-msg="Original short description cannot be blank" data-value-field="OriginalShortDesc" data-bind="value:' +options.field + '"/>')
              .appendTo(container)
        }

        function OriginalLongDescEditor(container, options) {
            $('<textarea  name="OriginalLongDesc" required class="k-input k-textbox" style="width: 80%;" data-text-field="OriginalLongDesc" width="100%"  data-required-msg="Original long description cannot be blank" data-value-field="OriginalLongDesc" data-bind="value:' + options.field + '"/>')
              .appendTo(container)
        }

        function CustomShortDescEditor(container, options) {
            $('<input type ="text" name="CustomShortDesc" required  class="k-input k-textbox" style="width: 80%;" data-text-field="CustomShortDesc" data-required-msg="Short Description cannot be blank" data-value-field="CustomShortDesc" data-bind="value:' + options.field + '"/>')
              .appendTo(container)
        }

        function CustomLongDescEditor(container, options) {
            $('<textarea  name="CustomLongDesc" required class="k-input k-textbox" style="width: 80%;" data-text-field="CustomLongDesc" width="100%"  data-required-msg="Long Description cannot be blank" data-value-field="CustomLongDesc" data-bind="value:' + options.field + '"/>')
              .appendTo(container)
        }

        // API RESULTCODE MAPPING - END
    }

})();
