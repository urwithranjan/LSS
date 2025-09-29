(function () {
   
    lssMvcApp.controllerProvider.register('BillingCycleRulesCtrl', BillingCycleRulesCtrl);
    BillingCycleRulesCtrl.$inject = ['$scope', 'commonLssService', '$stateParams', '$state'];
    //commonLssService.setTitle("Billing Cycle Rules");
    function BillingCycleRulesCtrl($scope, commonLssService, $stateParams, $state) {
        updateTokens();
        var _envid = localStorageService.get("userProfileData").EnvId;
        var Empid = localStorageService.get("userProfileData").EmployeeId;
        var BillingCycleRulesLabel = commonLssService.getCurrentLabels();
        var commonLabel = GetScreenLocalizationLabels("CommonScreen");
        var LoadBillingCycleRules = null;
        var data;
        var length;
        var preventAction = false;

        $scope.BillingCycleRulesGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS  Billing Cycle Rules Grid Export', 'BillingCycleRulesGrid'));// load Report
        //Bind Datasource
        $scope.LoadBillingCycleRulesGrid = new kendo.data.DataSource({
            transport: {
                read: function (options) {
                    $.ajax({
                        url: getBillingCycleRulesAPI,
                        dataType: "json",
                        data: {
                            Envid: _envid,
                        },
                        async: false,
                        cache: false,
                        success: function (result) {
                            options.success(result);
                            LoadBillingCycleRules = result;
                        },
                        error: function (result) {
                            alert(result);
                        }
                    });
                },
                update: function (options) {
                    preventAction = false;
                    var LOBCD = $("#DivisionLOB").data("kendoDropDownList").value();
                    //var LOBCD = options.data.LOB === null || options.data.LOB.LineOfBusinessCD === "" ? "0" : options.data.LOB.LineOfBusinessCD;
                    var ExDate = options.data.BILLING_CYCLE_EXCLUSION_DT === null ? ' ' : kendo.toString(kendo.parseDate(options.data.BILLING_CYCLE_EXCLUSION_DT), 'MM/dd/yyyy');
                    var BCTAmt = options.data.BILLING_CYCLE_THRESHOLD_AMT === "" ? 0 : options.data.BILLING_CYCLE_THRESHOLD_AMT;
                    var NDays = options.data.BILLING_CYCLE_NO_OF_DAYS === "" ? 0 : options.data.BILLING_CYCLE_NO_OF_DAYS;
                    var DivID = $("#DivisionSearch").data("kendoDropDownList").value();
                    if (IsDataNumeric(BCTAmt, NDays)) {
                        if (!IsDuplicate(options.data)) {

                            $.ajax({

                                url: updateBillingCycleRulesAPI,
                                dataType: "json",
                                data: {
                                    iEnvId: _envid,
                                    Div_ID: DivID,
                                    LOB_CD: LOBCD,
                                    BCT_Amount: BCTAmt,
                                    Exclusion_dt: ExDate,
                                    NoOfDays: NDays,
                                    ID: options.data.BILLING_CYCLE_RULE_ID,
                                    iEmployeeID: Empid,
                                },
                                async: false,
                                cache: false,
                                success: function (result) {
                                    var grid = $("#BillingCycleRulesGrid").data("kendoGrid");
                                    grid.dataSource.read();
                                },
                                error: function (result) {

                                }
                            });
                        }
                    }
                },
                create: function (options) {
                    preventAction = false;
                    var LOBCD = $("#DivisionLOB").data("kendoDropDownList").value();
                    var ExDate = options.data.BILLING_CYCLE_EXCLUSION_DT === null ? ' ' : kendo.toString(kendo.parseDate(options.data.BILLING_CYCLE_EXCLUSION_DT), 'MM/dd/yyyy');
                    var BCTAmt = options.data.BILLING_CYCLE_THRESHOLD_AMT === "" ? 0 : options.data.BILLING_CYCLE_THRESHOLD_AMT;
                    var NDays = options.data.BILLING_CYCLE_NO_OF_DAYS === "" ? 0 : options.data.BILLING_CYCLE_NO_OF_DAYS;
                    var DivID = $("#DivisionSearch").data("kendoDropDownList").value();
                    if (IsDataNumeric(BCTAmt, NDays)) {
                        if (!IsDuplicate(options.data)) {
                            $.ajax({
                                url: insertBillingCycleRulesAPI,
                                dataType: "json",
                                data: {
                                    iEnvId: _envid,
                                    Div_ID: DivID,
                                    LOB_CD: LOBCD,
                                    BCT_Amount: BCTAmt,
                                    Exclusion_dt: ExDate,
                                    NoOfDays: options.data.BILLING_CYCLE_NO_OF_DAYS === "" ? 0 : options.data.BILLING_CYCLE_NO_OF_DAYS,
                                    iEmployeeID: Empid,
                                },
                                async: false,
                                cache: false,
                                success: function (result) {
                                    var grid = $("#BillingCycleRulesGrid").data("kendoGrid");
                                    grid.dataSource.read();

                                },
                                error: function (result) {

                                }
                            });
                        }
                    }
                },
            },
            pageSize: $scope.BillingCycleRulesGridOptions.pageable.pageSize,
            schema: {
                model: {
                    id: "BILLING_CYCLE_RULE_ID",
                    fields: {
                        BILLING_CYCLE_RULE_ID:
                            {
                                editable: false,
                                nullable: false
                            },
                        BILLING_CYCLE_EXCLUSION_DT:
                            {
                                nullable: false,
                                defaultValue: "01/01/1980",
                                editable: false,
                                type: "date"
                            },
                        DIVISION:
                            {
                                validation: { required: true },
                                editable: true,
                                nullable: false,
                                defaultValue: { DivisionID: 0 }
                            },
                        LOB:
                            {
                                validation: { required: true },
                                editable: true,
                                nullable: false,
                                defaultValue: { index: 0 }
                            },
                        BILLING_CYCLE_THRESHOLD_AMT:
                            {
                                validation: { required: true, maxlength: 8, required: { message: BillingCycleRulesLabel.msgTHAReq } },
                            },
                        BILLING_CYCLE_NO_OF_DAYS:
                            {
                                //nullable: false,
                                //editable: true,
                                validation: { required: true, maxlength: 4, required: { message: BillingCycleRulesLabel.msgNODReq } },
                                //type: "number"
                            }
                    }
                }
            },

            requestStart: function (e) { //prevent grid navigation

                if (preventAction) {
                    e.preventDefault();
                }
            }
        });
        $scope.BillingCycleRulesGridOptions.dataSource = $scope.LoadBillingCycleRulesGrid;
        $scope.BillingCycleRulesGridOptions.dataBound = datalength;

        $scope.BillingCycleRulesGridOptions.columns = [{ field: "BILLING_CYCLE_RULE_ID", title: "BILLING_CYCLE_RULE_ID", hidden: true },
            { field: "DIVISION.Division", title: BillingCycleRulesLabel.lblDivision, editor: DivisionDropDownEditor, template: "#=DIVISION.Division#" },
                                                       {
                                                           field: "LOB.LineOfBusinessDESC",
                                                           title: BillingCycleRulesLabel.lblLOB,
                                                           editor: DivisionLOBDropDownEditor,
                                                           template: "#=LOB.LineOfBusinessDESC#"
                                                       },

                                                       {
                                                           field: "BILLING_CYCLE_THRESHOLD_AMT",
                                                           title: BillingCycleRulesLabel.lblTHAmount,                                                       
                                                           format: '{0:n2}',                                                      
                                                           attributes: { "class": "textalignright" } ,
                                                           template: "#=(BILLING_CYCLE_THRESHOLD_AMT== null) ? ' ' : kendo.toString(BILLING_CYCLE_THRESHOLD_AMT, '0.00') #"
                                                       },
                                                       {
                                                           field: "BILLING_CYCLE_EXCLUSION_DT",
                                                           title: BillingCycleRulesLabel.lblExDate,
                                                           template: "#= (BILLING_CYCLE_EXCLUSION_DT === null?' ':kendo.toString(kendo.parseDate(BILLING_CYCLE_EXCLUSION_DT), 'MM/dd/yyyy'))#"
                                                       },
                                                       {
                                                           field: "BILLING_CYCLE_NO_OF_DAYS",
                                                           title: BillingCycleRulesLabel.lblDays,
                                                           attributes: { "class": "textalignright" }
                                                           //editor: editNoOfDaysLength,
                                                           //template: '#=BILLING_CYCLE_NO_OF_DAYS#'
                                                       },

                                                       {
                                                           command: [{ name: "edit", text: { edit: " ", cancel: " ", update: " " } },
                                                          {
                                                              name: "Delete", text: "", imageClass: "k-icon k-delete",
                                                              click: function (e) {
                                                                  if (e)
                                                                      e.preventDefault();
                                                                  event.stopPropagation();
                                                                  var selectedrow = $(e.currentTarget).closest("td").closest("tr");
                                                                  var dataItem = $('#BillingCycleRulesGrid').data('kendoGrid').dataItem(selectedrow);
                                                                  bootbox.dialog({
                                                                      message: BillingCycleRulesLabel.msgDelete1 + " (" + dataItem.LOB.LineOfBusinessDESC + ") " + BillingCycleRulesLabel.msgDelete2 + " " + dataItem.DIVISION.Division,
                                                                      title: commonLabel.MsgTitle,
                                                                      buttons: {
                                                                          Yes: {
                                                                              label: "Yes",
                                                                              callback: function () {
                                                                                  $.ajax({
                                                                                      url: deleteBillingCycleRulesAPI,
                                                                                      dataType: "json",
                                                                                      data: {
                                                                                          iEnvId: _envid,
                                                                                          BillingCycleRuleId: dataItem.BILLING_CYCLE_RULE_ID
                                                                                      },
                                                                                      async: false,
                                                                                      cache: false,
                                                                                      success: function (result) {

                                                                                          var grid = $("#BillingCycleRulesGrid").data("kendoGrid");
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
                                                          }]
                                                       }
        ];


        //function editNoOfDaysLength(container, options) {
        //    $('<input  class="k-textbox"  type="Text" maxlength="4"  ng-key-pressed="Numeric" name="' + options.field + '"/>')
        //    .appendTo(container);
        //}

        function datalength(kendoEvent) {
            preventAction = false;
            length = kendoEvent.sender.dataSource._data.length;
            data = kendoEvent.sender.dataSource._data;
            commonLssService.CheckGrid('LSS  Billing Cycle Rules Grid Export', 'BillingCycleRulesGrid');
        }

        $scope.BillingCycleRulesGridOptions.autoBind = true;
        $scope.BillingCycleRulesGridOptions.groupable = false;
        $scope.BillingCycleRulesGridOptions.editable = {
            mode: 'inline',
            confirmation: false,
            create: true,
        };//for inline editing
        $scope.BillingCycleRulesGridOptions.toolbar = [{ name: "create", text: "", imageClass: "fa fa-plus-circle fa-2x fade1" }];
        $scope.BillingCycleRulesGridOptions.edit = function (e) {
            preventAction = true;
            $scope.deval = e.model.LOB.LineOfBusinessCD;
            e.container.parent().find('.k-window-title').text(e.model.isNew() ? "Add" : "Edit");
            if (e.model.isNew() == true) {
                //var division = $("#DivisionSearch").data("kendoDropDownList");
                var dropdownlist = $("#DivisionSearch").data("kendoDropDownList");
                dropdownlist.select(0);
                dropdownlist.trigger("change");

            }
        }

        $scope.BillingCycleRulesGridOptions.saveChanges = function () {
            preventAction = false;
        };
        $scope.BillingCycleRulesGridOptions.cancel = function () {
            preventAction = false;
        };

        var ddlDivisionId;
        var InvalidDivisionLOB;
        function DivisionDropDownEditor(container, options) {
            ddlDivisionId = options.model.DIVISION.DivisionID;
            var Divisiondatasource = null;
            $.ajax({
                url: getDivisionsToSetInvoicesThresholdAmountAPI,
                dataType: "json",
                data: {
                    iEnvId: _envid
                },
                async: false,
                cache: false,
                success: function (result) {
                    result.unshift({ "DivisionID": 0, "Division": "ALL" });

                    Divisiondatasource = result;
                },
                error: function (result) {
                }
            });

            $scope.Divisiondatasource = new kendo.data.DataSource({
                data: Divisiondatasource
            });

            $('<input id="DivisionSearch" required name="' + options.field + '"/>')
                .appendTo(container)
                .kendoDropDownList({
                    autoBind: true,
                    placeholder: "ALL",
                    dataSource: $scope.Divisiondatasource,
                    dataTextField: "Division",
                    dataValueField: "DivisionID",
                    serverFiltering: true,
                    change: function () {
                        loadDivisionLOB()
                    },
                    dataBound: function (e) {
                        setTimeout(function () {
                            $('#DivisionSearch').data('kendoDropDownList').select(function (dataItem) {
                                return dataItem.DivisionID === ddlDivisionId;
                            });
                            if ($('#DivisionSearch').data('kendoDropDownList').select() === -1) { //check whether any item is selected
                                $('#DivisionSearch').data('kendoDropDownList').select(0);
                            }
                        });
                    }
                })



        }

        var LOBdatasource = null;
        function loadDivisionLOB(e) {
            InvalidDivisionLOB = false;
            var parentDivisionId = $("#DivisionSearch").val();
            var child = $('#DivisionLOB').data().kendoDropDownList;
            child.enable(true);
            $("#DivisionLOB").val("").data("kendoDropDownList").text("");

            var DivisionLOB = $("#DivisionLOB").data("kendoDropDownList");
            DivisionLOB.dataSource.read({
                iEnvID: _envid,
                DivID: parentDivisionId
            });
        }
        function DivisionLOBDropDownEditor(container, options) {
            var divisionLobCd = options.model.LOB.LineOfBusinessCD;

            $('<input id="DivisionLOB" name="' + options.field + '"/>')
                .appendTo(container)
                .kendoDropDownList({

                    autoBind: true,
                    //placeholder: "ALL",
                    dataSource: {
                        transport: {
                            read: {
                                url: getBillingRulesDivisionLOBsAPI,
                                data: {
                                    iEnvID: _envid,
                                    DivID: ddlDivisionId
                                }
                            }
                        }

                    },
                    dataTextField: "LineOfBusinessDESC",
                    dataValueField: "LineOfBusinessCD",
                    serverFiltering: true,

                    dataBound: function (e) {
                        setTimeout(function () {
                            $('#DivisionLOB').data('kendoDropDownList').select(function (dataItem) {
                                return dataItem.LineOfBusinessCD === divisionLobCd;
                            });
                            if ($('#DivisionLOB').data('kendoDropDownList').select() === -1) { //check whether any item is selected
                                $('#DivisionLOB').data('kendoDropDownList').select(0);
                            }
                        });
                    }
                })

            // division.trigger("change");
        }

        function IsDuplicate(currentRow) {
            var currentDivId = $('#DivisionSearch').data('kendoDropDownList').value();
            if ($("#DivisionLOB").data("kendoDropDownList").value() == "") {
                for (var i = 0; i < length; i++) {
                    if (data[i].DIVISION.DivisionID == currentDivId && ((data[i].LOB.LineOfBusinessCD == undefined ? "" : (data[i].LOB.LineOfBusinessCD.toUpperCase()) == "") || (data[i].LOB.LineOfBusinessCD == undefined ? "ALL" : data[i].LOB.LineOfBusinessCD.toUpperCase() == "ALL")) && data[i].dirty == false) {
                        //bootbox.alert({
                        //    message: BillingCycleRulesLabel.msgDuplicate,
                        //    title: "Alert"
                        //})
                         showLssNotification('', BillingCycleRulesLabel.msgDuplicate, 'warning');
                        return true;
                        break;
                    }
                }
                return false;
            }
            else {
                for (var i = 0; i < length; i++) {
                    if (!data[i].dirty) {
                        if (data[i].DIVISION.DivisionID == currentDivId && ((data[i].LOB.LineOfBusinessDESC.toUpperCase() == $("#DivisionLOB").data("kendoDropDownList").text().toUpperCase()))) {
                            //bootbox.alert({
                            //    message: BillingCycleRulesLabel.msgDuplicate,
                            //    title: "Alert"
                            //})
                            showLssNotification('', BillingCycleRulesLabel.msgDuplicate, 'warning');
                            return true;
                            break;
                        }
                    }
                }
                return false;
            }
        }

        function IsDataNumeric(thresholdAmount, numberOfDays) {

            var bError = true;
            var message = "Form Message:" + '<br />' + '<br />';

            if (isNumeric(numberOfDays) == false) {
                message = message + "" + "\u2022" + BillingCycleRulesLabel.msgNODNumeric + '<br />'
                bError = false;
            }
            if (isDNumeric(thresholdAmount) == false || !(thresholdAmount.toString() === Number(thresholdAmount).toString())) {
                message = message + "" + "\u2022" + BillingCycleRulesLabel.msgTANumeric + '<br />'
                bError = false;
            }

            if (bError == false) {
                bootbox.alert({ message: message, title: "Alert" })
                message = '';
                return bError;
            }
            return bError;
        }

        function isNumeric(sNum) {
            var nKey = '0123456789';
            for (var i = 0; i < sNum.length; i++) {
                if (nKey.indexOf(sNum.charAt(i)) == -1) {
                    return false;
                }
            }
            return true;
        }

        function isDNumeric(sNum) {
            if (isNaN(sNum * 1))
                return false;
            return true;
        }
    }

})();
