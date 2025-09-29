
lssMvcApp.controllerProvider.register("PromptPayMaintCtrl", ['$scope', 'commonLssService', '$http', '$route', function ($scope, commonLssService, $http, $route) {
    updateTokens();
    commonLssService.setTitle("Prompt Pay Maintenance");
    var preventAction = false;
    var Env = localStorageService.get("userProfileData").EnvId;
    var EmployeeId = localStorageService.get("userProfileData").EmployeeId;
    //$scope.Labels = GetScreenLocalizationLabels("PromptPayMaint");
    $scope.Labels = commonLssService.getCurrentLabels();
    var dataVendorType = [{ text: 'Law Firm', value: 'L' }, { text: 'Vendor', value: 'V' }];
    
    $scope.PromptPayGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Prompt Pay Maintainance Export', 'PromptPayGrid'));
    var preventAction = false;

    $scope.PromptPaySource = new kendo.data.DataSource({
        transport: {
            parameterMap: function (options, operation) {
                if (operation !== "read" && options.models) {
                    return { models: kendo.stringify(options.models) };
                }

            },
            read: function (options) {
                $.ajax({
                    url: GetPromtPayAPI,
                    dataType: "json",
                    data: {
                        ienvId: Env
                    },
                    async: false,
                    cache: false,
                    success: function (result) {

                        options.success(result);
                    },
                    error: function (result) {
                    }
                });
                commonLssService.SetColumnOrderFromCriteria('PromptPayGrid');
            },
            update: function (options) {
                preventAction = false;
                if (options.data.DiscountType == "")
                    options.data.DiscountType = "B";
                if (options.data.DiscountPct == 0) {
                    bootbox.alert({
                        message: $scope.Labels.DiscPctageMsg,
                        title: "Warning",

                    });
                }
                else {
                    var vendortypeid = $('#vendorTypeDDL').data("kendoDropDownList").value();
                    var LawFirmTypes = $('#DivisionTypes').data("kendoDropDownList").value();
                    var firmid = $('#LawFirmTypes').data("kendoDropDownList").value();
                    var LawFirmoffice = $('#LawFirmoffice').data("kendoDropDownList").value();
                    $.ajax({
                        url: UpdatePromptPayMaintenanceAPI,

                        data: {
                            iEnvId: Env,
                            PromptPayId: options.data.PromptPayId,
                            sEmployeeID: EmployeeId,
                            FirmId: firmid,
                            VendorTypeCd: vendortypeid,
                            FirmOfficeId: LawFirmoffice,
                            DivisionId: LawFirmTypes,
                            NoOfDays: options.data.NoOfDays,
                            DiscountPct: options.data.DiscountPct,
                            DiscountType: options.data.DiscountType,
                        },
                        async: false,
                        cache: false,
                        success: function (result) {
                            options.success(result);
                            var grid = $("#PromptPayGrid").data("kendoGrid");
                            grid.dataSource.read();
                            if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                                $scope.$apply();
                            }


                        },
                        error: function (result) {

                        }
                    });
                }



            },
            create: function (options) {
                preventAction = false;
                if (options.data.DivisionID == "") {
                    options.data.DivisionID = 0;
                }
                if (options.data.DiscountType == "")
                    options.data.DiscountType = "B";

                if (options.data.DiscountPct == 0) {
                    bootbox.alert({
                        message: $scope.Labels.DiscPctageMsg,
                        title: "Warning",

                    });
                }
                else {
                    var vendortypeid = $('#vendorTypeDDL').data("kendoDropDownList").value();
                    var LawFirmTypes = $('#DivisionTypes').data("kendoDropDownList").value();
                    var firmid = $('#LawFirmTypes').data("kendoDropDownList").value();
                    var LawFirmoffice = $('#LawFirmoffice').data("kendoDropDownList").value();

                    $.ajax({
                        url: InsertPromptPayMaintenanceAPI,
                        dataType: "json",
                        data: {
                            iEnvId: Env,
                            PromptPayId: 0,
                            sEmployeeID: EmployeeId,
                            FirmId: firmid,
                            VendorTypeCd: vendortypeid,
                            FirmOfficeId: LawFirmoffice,
                            DivisionId: LawFirmTypes,
                            NoOfDays: options.data.NoOfDays,
                            DiscountPct: options.data.DiscountPct,
                            DiscountType: options.data.DiscountType,


                        },
                        async: false,
                        cache: false,
                        success: function (result) {
                            var grid = $("#PromptPayGrid").data("kendoGrid");
                            grid.dataSource.read();

                        },
                        error: function (result) {

                        }
                    });
                }

            }

        },

        schema: {
            model: {
                id: "PromptPayId",
                fields: {
                    PromptPayId: {
                        nullable: false,
                    },
                    VendorTypeCd: {
                        nullable: false,
                        //validation: { required: true },
                        //type: 'number'
                        defaultValue: 'L'
                    },
                    DivisionID: {
                        nullable: false,
                        editable: true,

                    },
                    FirmId: {
                        nullable: false,
                        editable: true,
                    },
                    FirmName: {
                        nullable: false,
                        editable: true,
                        validation: { required: true }
                    },
                    FirmOfficeId: {
                        nullable: false,
                        editable: true,
                        validation: { required: true }
                    },
                    NoOfDays: {
                        nullable: false,
                        editable: true,
                        type: "string",
                        defaultValue: 0
                        //validation: { required: true, required: { message: "Number Of Days is required" } },

                    },
                    DiscountPct: {
                        nullable: false,
                        editable: true,
                        type: 'number',
                        validation: {
                            required: true, //required: { message: "Discount percentage is required" }
                        }
                    },
                    DiscountType: {
                        editable: true,
                        maxLenth: 1
                    },
                }
            }
        },
        pageSize: $scope.PromptPayGridOptions.pageable.pageSize,
        requestStart: function (e) { //prevent grid navigation
            if (preventAction) {
                e.preventDefault();
            }
        }
    });

    $scope.PromptPayGridOptions.dataSource = $scope.PromptPaySource;

    $scope.PromptPayGridOptions.toolbar = [{ name: "create", text: "", imageClass: "fa fa-plus-circle fa-2x fade1" }];;
    $scope.PromptPayGridOptions.dataBound = datalength;
    $scope.PromptPayGridOptions.autobind = true;
    $scope.PromptPayGridOptions.editable = {
        mode: "inline",
        confirmation: false
    };
    $scope.PromptPayGridOptions.edit = function (e) {
        e.container.find("input[name='NoOfDays']").AllowNumericOnly();
        e.container.find("input[name='DiscountPercentage']").AllowNumericOnly();
        $scope.divisioneval = e.model.DivisionID;
        $scope.lawfrimval = e.model.FirmId;
        $scope.officeeval = e.model.FirmOfficeId;
        preventAction = true;
        //$scope.divIdVal = e.model.DivisionSearch.DivisionID;
    }
    jQuery.fn.AllowNumericOnly = function () {
        return this.each(function () {
            $(this).keydown(function (e) {
                var key = e.charCode || e.keyCode || 0;
                if (key < 20 || key == 46 || /[0-9]/.test(e.key))
                    return true
                else
                    return false;
            });
        });
    };


    $scope.PromptPayGridOptions.columns = [
               { field: "PromptPayId", title: "PromptPay Id", hidden: true, menu: false, attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright" } },
               { field: "VendorTypeCd", title: $scope.Labels.LabelVendorTypeCd, editor: vendorTypeEditor },
               { field: "DivisionID", title: $scope.Labels.LabelDiv, editor: DivisionTypeDropDownEditor },
               { field: "FirmId", hidden: true },
               { field: "FirmName", title: $scope.Labels.LabelLawFirmVendor, editor: LawFirmTypeDropDownEditor, attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright" } },
               { field: "FirmOfficeId", title: $scope.Labels.LabelLawFirmOff, editor: LawFirmOfficeTypeDropDownEditor, attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright" } },
               { field: "NoOfDays", title: "Number Of Days", title: $scope.Labels.LabelNoOfDays, attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright" } },
               { field: "DiscountPct", title: "Discount Percentage", min: 1, editor: DiscountTypeEditor, title: $scope.Labels.LabelDisPer, attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright" } },
               {
                   field: "DiscountType",
                   title: $scope.Labels.LabelDisType, editor: editDiscountType,
                   template: '#=DiscountType#'

               },
               {
                   command: [{ name: "edit", text: { edit: " ", cancel: " ", update: " " } },
                                                          {
                                                              name: "Delete", text: "", imageClass: "k-icon k-delete",
                                                              click: function (e) {  //add a click event listener on the delete button
                                                                  e.preventDefault();
                                                                  e.stopPropagation();
                                                                  var selectedrow = $(e.currentTarget).closest("td").closest("tr");
                                                                  var dataItem = $('#PromptPayGrid').data('kendoGrid').dataItem(selectedrow);
                                                                  bootbox.dialog({

                                                                      message: $scope.Labels.Confirmation,
                                                                      title: $scope.Labels.LegalSolutionsSuite,
                                                                      buttons: {
                                                                          Yes: {
                                                                              label: $scope.Labels.yes,
                                                                              callback: function () {

                                                                                  $.ajax({
                                                                                      url: DeletePromptPayMaintenanceAPI,
                                                                                      dataType: "json",
                                                                                      data: {
                                                                                          iEnvId: Env,
                                                                                          lId: dataItem.PromptPayId
                                                                                      },
                                                                                      async: false,
                                                                                      cache: false,
                                                                                      success: function (result) {

                                                                                          var grid = $("#PromptPayGrid").data("kendoGrid");
                                                                                          grid.dataSource.read();
                                                                                      },
                                                                                      error: function (result) {

                                                                                      }
                                                                                  });
                                                                              }
                                                                          },
                                                                          No: {
                                                                              label: $scope.Labels.no,
                                                                              callback: function () {

                                                                              }
                                                                          }
                                                                      }
                                                                  });


                                                              }
                                                          }
                   ]
               }
    ];

    $scope.LawFirmTypesDropDownLisOnChange = function () {
        let LawFirmId = $('#LawFirmTypes').data("kendoDropDownList").value();
        if (LawFirmId == "")
            LawFirmId = 0;

        //$("#OfficeID").val("").data("kendoDropDownList").text("");
        var officedrop = $("#LawFirmoffice").data("kendoDropDownList");
        officedrop.dataSource.read({
            iEnvID: Env,
            iFirmId: LawFirmId,
        });
    }

    function deleteItem(e) {

    }

    function editDiscountType(container, options) {
        $('<input  class="k-textbox"  type="Text" maxlength="1"  name="' + options.field + '"/>')
        .appendTo(container);
    }
    function datalength(kendoEvent) {
        preventAction = false;
        commonLssService.CheckGrid('LSS Prompt Pay Maintainance Export', 'PromptPayGrid');
    }

    function vendorTypeEditor(container, options) {
        var vendorTypeCd = options.model.VendorTypeCd;
        $('<input id="vendorTypeDDL" required  name="' + options.field + '"/>')
                       .appendTo(container)
                           .kendoDropDownList({
                               autoBind: true,
                               dataTextField: "text",
                               dataValueField: "value",
                               serverFiltering: true,
                               dataSource: {
                                   data: dataVendorType
                               },
                               select: function (e) {
                                   let lawFirmOffice = $("#LawFirmoffice").data("kendoDropDownList");
                                   lawFirmOffice.select(0);
                                   if (e.dataItem.value == "V") {
                                       lawFirmOffice.enable(false);
                                       $scope.CurrentLawFirmDataSource = $scope.vendorsDataSource;
                                   } else {
                                       lawFirmOffice.enable(true);
                                       $scope.CurrentLawFirmDataSource = $scope.lawFirmDataSource;
                                   }
                                   let lawFirmDDL = $("#LawFirmTypes").data("kendoDropDownList");
                                   lawFirmDDL.setDataSource($scope.CurrentLawFirmDataSource);
                                   lawFirmDDL.dataSource.read();
                               },
                               dataBound: function (e) {
                                   setTimeout(function () {
                                       $('#vendorTypeDDL').data('kendoDropDownList').select(function (dataItem) {
                                           return dataItem.value === vendorTypeCd;
                                       });
                                   });
                               }
                           });
        $('<span class="k-invalid-msg" data-for="' + options.field + '"></span>').appendTo(container);

    }

    function DivisionTypeDropDownEditor(container, options) {
        //ddlDivisionType = options.model.MatterEmailOptionsEmailTypes.EMAIL_TYPE_COMP_DESC;
        var divisionId = options.model.DivisionID;
        $('<input id="DivisionTypes" name="' + options.field + '"/>')
                        .appendTo(container)
                            .kendoDropDownList({
                                autoBind: true,
                                dataTextField: "DivisionName",
                                dataValueField: "DivisionId",
                                serverFiltering: true,
                                dataSource: {
                                    transport: {
                                        read: {
                                            url: GetPromptDivisionsAPI,
                                            data: {
                                                iEnvID: Env,
                                            }
                                        }
                                    },

                                    requestEnd: function (e) {
                                        e.response.unshift({
                                            DivisionName: "All", DivisionId: "0"
                                        });
                                    }
                                },

                                dataBound: function (e) {
                                    setTimeout(function () {
                                        $('#DivisionTypes').data('kendoDropDownList').select(function (dataItem) {
                                            return dataItem.DivisionName === divisionId;
                                        });
                                        if ($('#DivisionTypes').data('kendoDropDownList').select() === -1) { //check whether any item is selected
                                            $('#DivisionTypes').data('kendoDropDownList').select(0);
                                        }
                                    });
                                }
                            });
    }
    function LawFirmTypeDropDownEditor(container, options) {
        if (options.model.VendorTypeCd == 'V') {
            $scope.CurrentLawFirmDataSource = $scope.vendorsDataSource;
        } else {
            $scope.CurrentLawFirmDataSource = $scope.lawFirmDataSource;
        }
        if (options.model.FirmId == '') {
            $('<input id="LawFirmTypes" required validationMessage = "' + $scope.Labels.lawfirmreq + '" name="' + options.field + '"/>')
                            .appendTo(container)
                                .kendoDropDownList({
                                    autoBind: false,
                                    dataTextField: "LawFirm",
                                    dataValueField: "LawFirmID",
                                    serverFiltering: true,
                                    cache: false,
                                    optionLabel: {
                                        LawFirm: "Please Select...",
                                        LawFirmID: "0"
                                    },
                                    dataSource: $scope.CurrentLawFirmDataSource,
                                });
            $('<span class="k-invalid-msg" data-for="' + options.field + '"></span>').appendTo(container);
        } else {
            $('<input id="LawFirmTypes" required validationMessage = "' + $scope.Labels.lawfirmreq + '" name="' + options.field + '"/>')
                                   .appendTo(container)
                                       .kendoDropDownList({
                                           autoBind: true,
                                           dataTextField: "LawFirm",
                                           dataValueField: "LawFirmID",
                                           serverFiltering: true,
                                           optionLabel: {
                                               LawFirm: "Please Select...",
                                               LawFirmID: "0"
                                           },
                                           dataSource: $scope.CurrentLawFirmDataSource,
                                           //requestEnd: function (e) {
                                           //    e.response.unshift({
                                           //        LawFirm: "Please Select A Firm", LawFirmID: 0
                                           //    });
                                           //   // $('<span class="k-invalid-msg" data-for="' + options.field + '"></span>').appendTo(container);
                                           //}
                                           //},

                                           dataBound: function (e) {
                                               setTimeout(function () {
                                                   $('#LawFirmTypes').data('kendoDropDownList').select(function (dataItem) {
                                                       return dataItem.LawFirmID === $scope.lawfrimval;
                                                   });
                                                   if ($('#LawFirmTypes').data('kendoDropDownList').select() === 0) { //check whether any item is selected
                                                       $('#LawFirmTypes').data('kendoDropDownList').select(0);
                                                   }
                                               });
                                           }
                                       });
            $('<span class="k-invalid-msg" data-for="' + options.field + '"></span>').appendTo(container);

        }
        $('#LawFirmTypes').data("kendoDropDownList").bind("change", $scope.LawFirmTypesDropDownLisOnChange);
    }

    function DiscountTypeEditor(container, options) {
        $('<input id="DiscountType" name="' + options.field + '" type="number" min=0 />')
                        .appendTo(container)

    }

    function LawFirmOfficeTypeDropDownEditor(container, options) {
        var firmOfficeId = options.model.FirmOfficeId;
        var lawfirmid = 0;
        if (options.model.PromptPayId == "") {
            lawfirmid = options.model.LawFirmID = 0;
        }
        else {
            if (options.model.CompanyID === "")
                lawfirmid = 0;
            else
                lawfirmid = options.model.CompanyID;
        }
        $('<input id="LawFirmoffice" name="' + options.field + '" />')
                        .appendTo(container)
                            .kendoDropDownList({
                                autoBind: true,
                                dataTextField: "LawFirmOffice",
                                dataValueField: "LawFirmOfficeId",
                                serverFiltering: true,
                                dataSource: {
                                    transport: {
                                        read: {
                                            url: GetLawFirmOfficeListAPI,
                                            data: {
                                                iEnvID: Env,
                                                iFirmId: lawfirmid,

                                            }
                                        }
                                    },
                                    requestEnd: function (e) {
                                        e.response.unshift({
                                            LawFirmOffice: "Please Select A Firm Office", LawFirmOfficeId: 0
                                        });
                                    }
                                },
                                dataBound: function (e) {
                                    let dataItem = $("#PromptPayGrid").data("kendoGrid").dataItem($(e.sender.element).closest("tr"));
                                    let lawFirmOffice = $('#LawFirmoffice').data('kendoDropDownList');
                                    if (dataItem.VendorTypeCd == 'V') {
                                        lawFirmOffice.select(0);
                                        lawFirmOffice.enable(false);
                                    } else {
                                        lawFirmOffice.enable(true);
                                        setTimeout(function () {
                                            lawFirmOffice.select(function (dataItem) {
                                                return dataItem.LawFirmOffice === $scope.officeeval;
                                            });
                                            if (lawFirmOffice.select() === -1) { //check whether any item is selected
                                                lawFirmOffice.select(0);
                                            }
                                        });
                                    }
                                }
                            });
        //if (options.model.PromptPayId == "")
        //    $("#LawFirmTypes").attr("disabled", "true")
    }

    $scope.lawFirmDataSource = new kendo.data.DataSource({
        transport: {
            read: {
                url: GetActiveLawFirmsAPI,
                data: {
                    iEnvID: Env
                }
            }
        }
    });

    $scope.vendorsDataSource = new kendo.data.DataSource({
        transport: {
            read: function (options) {
                $.ajax({
                    url: getSearchOptionsAPI,
                    data: {
                        iEnvId: localStorageService.get("userProfileData").EnvId,
                        sParamType: "V"
                    },
                    dataType: "json",
                    success: function (result) {
                        let returnArray = $.map(result, function (element) {
                            return { LawFirm: element.DisplayName, LawFirmID: element.Id };
                        });
                        options.success(returnArray);
                    },
                    error: function (result) {
                        options.error(result);
                    }
                });
            }
        }
    });
}]);